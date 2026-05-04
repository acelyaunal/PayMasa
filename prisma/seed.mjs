import { PrismaClient, TableStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: "demo-cafe" },
    update: { name: "Demo Cafe" },
    create: {
      name: "Demo Cafe",
      slug: "demo-cafe",
    },
  });

  const tables = Array.from({ length: 5 }, (_, index) => ({
    code: `DEMO-T${index + 1}`,
    name: `Masa ${index + 1}`,
  }));

  for (const table of tables) {
    await prisma.table.upsert({
      where: {
        restaurantId_code: {
          restaurantId: restaurant.id,
          code: table.code,
        },
      },
      update: {
        name: table.name,
      },
      create: {
        restaurantId: restaurant.id,
        code: table.code,
        name: table.name,
        status: TableStatus.AVAILABLE,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
