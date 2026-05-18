import { Router } from 'express';
import { clientSchema } from '../utils/validation.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const clients = await req.prisma.client.findMany({
      where: {
        workspaceId: req.user.workspaceId,
        deletedAt: null
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const client = await req.prisma.client.findFirst({
      where: {
        id: req.params.id,
        workspaceId: req.user.workspaceId,
        deletedAt: null
      },
      include: {
        invoices: {
          select: {
            id: true,
            invoiceNumber: true,
            total: true,
            status: true,
            dueDate: true
          }
        }
      }
    });
    
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = clientSchema.parse(req.body);
    
    const client = await req.prisma.client.create({
      data: {
        ...data,
        workspaceId: req.user.workspaceId
      }
    });
    res.status(201).json(client);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to create client' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = clientSchema.parse(req.body);
    
    const client = await req.prisma.client.update({
      where: { id: req.params.id },
      data: {
        ...data,
        workspaceId: req.user.workspaceId
      }
    });
    res.json(client);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to update client' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await req.prisma.client.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date() }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

export default router;
