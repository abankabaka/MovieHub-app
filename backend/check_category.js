const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const movie = await prisma.movie.findFirst({
    include: { category: true }
  });
  console.log("Movie category:", movie.category);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
