import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  try {
    if (req.user.role !== 'AGENCY_OWNER') {
      return res.status(403).json({ error: 'Only agency owners can manage team' });
    }

    const members = await req.prisma.teamMember.findMany({
      where: { workspaceId: req.user.workspaceId },
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true, createdAt: true }
        }
      }
    });
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
});

router.post('/invite', async (req, res) => {
  try {
    if (req.user.role !== 'AGENCY_OWNER') {
      return res.status(403).json({ error: 'Only agency owners can invite members' });
    }

    const { email, role, permissions } = req.body;
    
    let user = await req.prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      const passwordHash = await bcrypt.hash(Math.random().toString(36), 12);
      user = await req.prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName: '',
          lastName: '',
          role: 'TEAM_MEMBER',
          workspaceId: req.user.workspaceId
        }
      });
    }

    await req.prisma.teamMember.create({
      data: {
        workspaceId: req.user.workspaceId,
        userId: user.id,
        role: role || 'TEAM_MEMBER',
        permissions: permissions || {}
      }
    });

    res.json({ success: true, message: 'Team member added' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to invite team member' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'AGENCY_OWNER') {
      return res.status(403).json({ error: 'Only agency owners can remove members' });
    }

    await req.prisma.teamMember.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove team member' });
  }
});

export default router;
