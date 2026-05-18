import { Router } from 'express';
import { workspaceSchema } from '../utils/validation.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const workspace = await req.prisma.workspace.findFirst({
      where: { id: req.user.workspaceId }
    });
    res.json(workspace);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workspace' });
  }
});

router.put('/', async (req, res) => {
  try {
    const data = workspaceSchema.parse(req.body);
    
    const workspace = await req.prisma.workspace.update({
      where: { id: req.user.workspaceId },
      data: {
        name: data.name,
        gstin: data.gstin,
        pan: data.pan,
        address: data.address,
        city: data.city,
        state: data.state,
        stateCode: data.stateCode,
        pincode: data.pincode,
        bankName: data.bankName,
        accountNo: data.accountNo,
        ifsc: data.ifsc,
        upiId: data.upiId,
        invoicePrefix: data.invoicePrefix,
        invoiceStartNumber: data.invoiceStartNumber,
        defaultTerms: data.defaultTerms,
        defaultCurrency: data.defaultCurrency,
        logoUrl: data.logoUrl,
      }
    });
    res.json(workspace);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to update workspace' });
  }
});

router.get('/invite-code', async (req, res) => {
  try {
    const workspace = await req.prisma.workspace.findFirst({
      where: { id: req.user.workspaceId }
    });
    res.json({ inviteCode: workspace?.inviteCode });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get invite code' });
  }
});

export default router;
