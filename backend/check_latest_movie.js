const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const latestMovie = await prisma.movie.findFirst({
    orderBy: { createdAt: 'desc' },
    include: { category: true }
  });
  console.log("Latest Movie:", JSON.stringify(latestMovie, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
