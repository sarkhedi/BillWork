import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const workspaceId = req.user.workspaceId;
    
    const invoices = await req.prisma.invoice.findMany({
      where: { workspaceId, deletedAt: null }
    });

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const totalRevenue = invoices
      .filter(i => i.status === 'PAID')
      .reduce((sum, i) => sum + Number(i.total), 0);
    
    const outstanding = invoices
      .filter(i => ['SENT', 'VIEWED'].includes(i.status))
      .reduce((sum, i) => sum + Number(i.total), 0);
    
    const overdue = invoices
      .filter(i => i.status === 'OVERDUE')
      .reduce((sum, i) => sum + Number(i.total), 0);
    
    const paidThisMonth = invoices
      .filter(i => i.status === 'PAID' && new Date(i.updatedAt) >= thisMonth)
      .reduce((sum, i) => sum + Number(i.total), 0);

    const statusCounts = {
      DRAFT: invoices.filter(i => i.status === 'DRAFT').length,
      SENT: invoices.filter(i => i.status === 'SENT').length,
      VIEWED: invoices.filter(i => i.status === 'VIEWED').length,
      PAID: invoices.filter(i => i.status === 'PAID').length,
      OVERDUE: invoices.filter(i => i.status === 'OVERDUE').length,
      CANCELLED: invoices.filter(i => i.status === 'CANCELLED').length
    };

    const monthlyRevenue = [];
    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      
      const revenue = invoices
        .filter(i => {
          const date = new Date(i.updatedAt);
          return i.status === 'PAID' && date >= monthStart && date <= monthEnd;
        })
        .reduce((sum, i) => sum + Number(i.total), 0);
      
      monthlyRevenue.push({
        month: monthStart.toLocaleString('default', { month: 'short' }),
        revenue
      });
    }

    const recentInvoices = await req.prisma.invoice.findMany({
      where: { workspaceId, deletedAt: null },
      include: { client: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    const clientStats = await req.prisma.client.findMany({
      where: { workspaceId, deletedAt: null },
      include: {
        invoices: {
          where: { deletedAt: null }
        }
      }
    });

    const topClients = clientStats
      .map(c => ({
        id: c.id,
        name: c.name,
        totalInvoices: c.invoices.length,
        totalBilled: c.invoices.reduce((sum, i) => sum + Number(i.total), 0)
      }))
      .sort((a, b) => b.totalBilled - a.totalBilled)
      .slice(0, 5);

    const result = {
      totalRevenue,
      outstanding,
      overdue,
      paidThisMonth,
      invoiceCount: invoices.length,
      statusCounts,
      monthlyRevenue,
      recentInvoices,
      topClients
    };

    if (req.user.role === 'AGENCY_OWNER') {
      const teamMembers = await req.prisma.teamMember.findMany({
        where: { workspaceId },
        include: {
          user: { select: { firstName: true, lastName: true } },
          _count: { select: { invoices: true } }
        }
      });

      const teamStats = await req.prisma.invoice.groupBy({
        by: ['createdById'],
        where: { workspaceId, deletedAt: null },
        _sum: { total: true }
      });

      result.teamStats = teamMembers.map(m => ({
        name: `${m.user.firstName} ${m.user.lastName}`,
        invoiceCount: m._count.invoices,
        revenue: teamStats.find(s => s.createdById === m.userId)?._sum.total || 0
      }));
    }

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

export default router;
