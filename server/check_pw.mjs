import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const p = new PrismaClient();
try {
  const user = await p.user.findUnique({ where: { email: 'sarkhedimahek09@gmail.com' } });
  if (!user) { console.log('User not found'); process.exit(); }
  
  console.log('User found:', user.email);
  console.log('passwordHash exists:', !!user.passwordHash);
  console.log('Hash preview:', user.passwordHash?.slice(0, 10));
  
  // Test a few common passwords
  for (const pw of ['password123', 'Password123', '12345678', 'test1234']) {
    const match = await bcrypt.compare(pw, user.passwordHash);
    console.log(`password "${pw}": ${match ? '✅ MATCH' : '❌ no match'}`);
  }
} catch(e) {
  console.error(e.message);
} finally {
  await p.$disconnect();
}
