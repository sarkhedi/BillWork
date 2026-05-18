import { z } from 'zod';

export const signupSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters')
    .transform(val => val.toLowerCase().trim()),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
  firstName: z
    .string()
    .min(1, 'First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes'),
  role: z.enum(['BUSINESS_OWNER', 'TEAM_MEMBER'], {
    errorMap: () => ({ message: 'Please select a valid role' })
  }),
  workspaceName: z
    .string()
    .optional(),
  inviteCode: z
    .string()
    .optional(),
}).refine(data => {
  if (data.role === 'BUSINESS_OWNER') {
    return data.workspaceName && data.workspaceName.trim().length >= 3;
  }
  if (data.role === 'TEAM_MEMBER') {
    return data.inviteCode && data.inviteCode.trim().length === 6;
  }
  return true;
}, {
  message: 'Workspace name is required for business owners and invite code is required for team members',
  path: ['role']
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required'),
});

export const workspaceSchema = z.object({
  name: z.string().min(1, 'Workspace/Business name is required'),
  gstin: z.string()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid Indian GSTIN format')
    .optional()
    .or(z.literal('')),
  pan: z.string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number format')
    .optional()
    .or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  stateCode: z.string().length(2, 'State code must be exactly 2 letters').optional().or(z.literal('')),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be exactly 6 digits').optional().or(z.literal('')),
  bankName: z.string().optional().or(z.literal('')),
  accountNo: z.string().regex(/^[0-9]{9,18}$/, 'Account number must be between 9 and 18 digits').optional().or(z.literal('')),
  ifsc: z.string()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid bank IFSC code format')
    .optional()
    .or(z.literal('')),
  upiId: z.string().regex(/^[\w.-]+@[\w.-]+$/, 'Invalid UPI ID format (e.g., name@okaxis)').optional().or(z.literal('')),
  invoicePrefix: z.string().max(10, 'Prefix must be under 10 characters').optional().or(z.literal('')),
  invoiceStartNumber: z.number().int().min(1, 'Starting invoice number must be at least 1').optional(),
  defaultTerms: z.string().optional().or(z.literal('')),
  defaultCurrency: z.string().length(3, 'Currency code must be exactly 3 characters').optional().or(z.literal('')),
  logoUrl: z.string().url('Invalid Logo URL format').optional().or(z.literal('')),
});

export const clientSchema = z.object({
  name: z.string().min(1, 'Client name is required'),
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  phone: z.string().regex(/^[6-9][0-9]{9}$/, 'Invalid Indian mobile number').optional().or(z.literal('')),
  gstin: z.string()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid Indian GSTIN format')
    .optional()
    .or(z.literal('')),
  pan: z.string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number format')
    .optional()
    .or(z.literal('')),
  billingAddress: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  stateCode: z.string().length(2, 'State code must be exactly 2 characters').optional().or(z.literal('')),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be exactly 6 digits').optional().or(z.literal('')),
});

export const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  issueDate: z.string().min(1, 'Issue date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  currency: z.string().default('INR'),
  notes: z.string().optional().or(z.literal('')),
  terms: z.string().optional().or(z.literal('')),
  reverseCharge: z.boolean().default(false),
  lineItems: z.array(
    z.object({
      description: z.string().min(1, 'Item description is required'),
      hsnSac: z.string().optional().or(z.literal('')),
      quantity: z.number().min(0.01, 'Quantity must be greater than zero'),
      unit: z.string().default('PCS'),
      rate: z.number().min(0, 'Rate cannot be negative'),
      taxRate: z.number().min(0, 'Tax rate cannot be negative'),
      discount: z.number().min(0, 'Discount cannot be negative').default(0),
    })
  ).min(1, 'At least one item is required in the invoice'),
});
