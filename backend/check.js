const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log("Users:", users);

  const movies = await prisma.movie.findMany();
  console.log("Movies count:", movies.length);
  
  const agg = await prisma.movie.aggregate({
    _sum: { views: true },
  });
  console.log("Movie views agg:", agg);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
