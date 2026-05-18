import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { invoiceSchema } from '../utils/validation.js';

const router = Router();
const prisma = new PrismaClient();

const calculateInvoiceTotals = (lineItems) => {
  let subtotal = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  lineItems.forEach(item => {
    const itemTotal = item.quantity * item.rate * (1 - (item.discount || 0) / 100);
    subtotal += itemTotal;
    
    const taxAmount = itemTotal * (item.taxRate / 100);
    cgst += taxAmount / 2;
    sgst += taxAmount / 2;
    igst += taxAmount;
  });

  return { subtotal, cgst, sgst, igst };
};

router.get('/', async (req, res) => {
  try {
    const { status, clientId, startDate, endDate } = req.query;
    
    const where = {
      workspaceId: req.user.workspaceId,
      deletedAt: null,
      ...(status && { status }),
      ...(clientId && { clientId }),
      ...(startDate && { issueDate: { gte: new Date(startDate) } }),
      ...(endDate && { dueDate: { lte: new Date(endDate) } })
    };

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        client: { select: { id: true, name: true, email: true } },
        creator: { select: { firstName: true, lastName: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: {
        id: req.params.id,
        workspaceId: req.user.workspaceId,
        deletedAt: null
      },
      include: {
        client: true,
        lineItems: true,
        creator: { select: { firstName: true, lastName: true } }
      }
    });
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = invoiceSchema.parse(req.body);
    
    const workspace = await prisma.workspace.findFirst({
      where: { id: req.user.workspaceId }
    });
    
    const count = await prisma.invoice.count({
      where: { workspaceId: req.user.workspaceId }
    });
    
    const invoiceNumber = `${workspace.invoicePrefix}-${(workspace.invoiceStartNumber + count).toString().padStart(4, '0')}`;
    
    const lineItems = data.lineItems.map(item => ({
      ...item,
      amount: item.quantity * item.rate * (1 - (item.discount || 0) / 100)
    }));
    
    const totals = calculateInvoiceTotals(lineItems);
    const discountAmount = data.discount || 0;
    const totalAfterDiscount = totals.subtotal - discountAmount;
    const total = totalAfterDiscount + totals.cgst + totals.sgst + totals.igst;
    
    const invoice = await prisma.invoice.create({
      data: {
        workspaceId: req.user.workspaceId,
        createdById: req.user.id,
        clientId: data.clientId,
        invoiceNumber,
        issueDate: new Date(data.issueDate),
        dueDate: new Date(data.dueDate),
        currency: data.currency || 'INR',
        status: 'DRAFT',
        notes: data.notes,
        terms: data.terms,
        reverseCharge: data.reverseCharge,
        subtotal: totals.subtotal,
        discount: discountAmount,
        cgst: totals.cgst,
        sgst: totals.sgst,
        igst: totals.igst,
        total,
        lineItems: { create: lineItems }
      },
      include: { lineItems: true, client: true }
    });

    await prisma.auditLog.create({
      data: {
        invoiceId: invoice.id,
        userId: req.user.id,
        action: 'CREATE',
        newStatus: 'DRAFT'
      }
    });

    res.status(201).json(invoice);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = invoiceSchema.partial().parse(req.body);
    const { lineItems, ...invoiceData } = data;
    
    const updateData = {
      ...invoiceData,
      ...(data.issueDate && { issueDate: new Date(data.issueDate) }),
      ...(data.dueDate && { dueDate: new Date(data.dueDate) })
    };

    if (lineItems) {
      await prisma.lineItem.deleteMany({ where: { invoiceId: req.params.id } });
      updateData.lineItems = {
        create: lineItems.map(item => ({
          ...item,
          amount: item.quantity * item.rate * (1 - (item.discount || 0) / 100)
        }))
      };
      
      const totals = calculateInvoiceTotals(lineItems);
      updateData.subtotal = totals.subtotal;
      updateData.cgst = totals.cgst;
      updateData.sgst = totals.sgst;
      updateData.igst = totals.igst;
      updateData.total = totals.subtotal + totals.cgst + totals.sgst + totals.igst;
    }

    const invoice = await prisma.invoice.update({
      where: { id: req.params.id },
      data: updateData,
      include: { lineItems: true, client: true }
    });
    
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const oldInvoice = await prisma.invoice.findUnique({ where: { id: req.params.id } });
    
    const invoice = await prisma.invoice.update({
      where: { id: req.params.id },
      data: { status }
    });

    await prisma.auditLog.create({
      data: {
        invoiceId: invoice.id,
        userId: req.user.id,
        action: 'STATUS_CHANGE',
        oldStatus: oldInvoice.status,
        newStatus: status
      }
    });

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.invoice.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date() }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

export default router;
