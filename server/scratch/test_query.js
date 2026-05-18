import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Testing prisma.invoice.findMany...');
    const result = await prisma.invoice.findMany({
      include: {
        client: true,
        creator: true
      }
    });
    console.log('Success! Invoices count:', result.length);
  } catch (err) {
    console.error('ERROR OCCURRED:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
