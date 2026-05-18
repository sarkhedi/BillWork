import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { signupSchema, loginSchema } from '../utils/validation.js';

const router = Router();
const prisma = new PrismaClient();

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

router.post('/signup', async (req, res) => {
  try {
    const data = signupSchema.parse(req.body);
    
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    let workspaceId = null;
    let inviteCode = null;

    if (data.role === 'TEAM_MEMBER') {
      if (!data.inviteCode) {
        return res.status(400).json({ error: 'Invite code required for team members' });
      }
      const owner = await prisma.user.findFirst({
        where: { inviteCode: data.inviteCode }
      });
      if (!owner || !owner.workspaceId) {
        return res.status(400).json({ error: 'Invalid invite code' });
      }
      workspaceId = owner.workspaceId;
    } else {
      if (data.role === 'BUSINESS_OWNER' && (!data.workspaceName || !data.workspaceName.trim())) {
        return res.status(400).json({ error: 'Workspace name is required for business owners' });
      }

      const workspace = await prisma.workspace.create({
        data: {
          name: data.workspaceName || `${data.firstName}'s Workspace`,
          ownerId: 'pending',
        }
      });
      workspaceId = workspace.id;
    }

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        workspaceId,
        inviteCode: data.role !== 'TEAM_MEMBER' ? generateInviteCode() : null,
      }
    });

    if (data.role !== 'TEAM_MEMBER') {
      await prisma.workspace.update({
        where: { id: workspaceId },
        data: { ownerId: user.id }
      });
    } else {
      await prisma.teamMember.create({
        data: {
          workspaceId,
          userId: user.id,
          role: 'TEAM_MEMBER'
        }
      });
    }

    const token = generateToken(user.id);
    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        workspaceId: user.workspaceId,
      },
      inviteCode
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { workspace: true }
    });

    if (!user || user.deletedAt) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        plan: user.plan,
        planExpiresAt: user.planExpiresAt,
        workspaceId: user.workspaceId,
        workspace: user.workspace ? {
          id: user.workspace.id,
          name: user.workspace.name,
          gstin: user.workspace.gstin,
          logoUrl: user.workspace.logoUrl,
        } : null,
      }
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { workspace: true }
    });

    if (!user || user.deletedAt) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        plan: user.plan,
        planExpiresAt: user.planExpiresAt,
        workspaceId: user.workspaceId,
        workspace: user.workspace,
      }
    });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

router.post('/upgrade', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token' });
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const { plan } = req.body;
    const planName = plan ? plan.toUpperCase() : null;
    if (!['FREE', 'PRO', 'AGENCY'].includes(planName)) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    let expiresAt = null;
    if (planName !== 'FREE') {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);
    }

    const updatedUser = await prisma.user.update({
      where: { id: decoded.userId },
      data: { plan: planName, planExpiresAt: expiresAt }
    });

    res.json({
      success: true,
      plan: updatedUser.plan,
      planExpiresAt: updatedUser.planExpiresAt
    });
  } catch (error) {
    res.status(500).json({ error: 'Upgrade failed' });
  }
});

export default router;
