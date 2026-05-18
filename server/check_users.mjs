import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
try {
  const users = await p.user.findMany({ select: { email: true, role: true, plan: true, firstName: true } });
  console.log('Total users:', users.length);
  console.log(JSON.stringify(users, null, 2));
} catch(e) {
  console.error(e.message);
} finally {
  await p.$disconnect();
}
