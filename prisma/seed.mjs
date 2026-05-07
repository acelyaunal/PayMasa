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

  await prisma.payment.deleteMany({
    where: { restaurantId: restaurant.id },
  });

  await prisma.orderItem.deleteMany({
    where: {
      order: {
        restaurantId: restaurant.id,
      },
    },
  });

  await prisma.order.deleteMany({
    where: { restaurantId: restaurant.id },
  });

  await prisma.menuItem.deleteMany({
    where: { restaurantId: restaurant.id },
  });

  await prisma.menuCategory.deleteMany({
    where: { restaurantId: restaurant.id },
  });

  await prisma.table.deleteMany({
    where: { restaurantId: restaurant.id },
  });

  const tables = Array.from({ length: 5 }, (_, index) => ({
    code: `DEMO-T${index + 1}`,
    name: `Masa ${index + 1}`,
  }));

  for (const table of tables) {
    await prisma.table.create({
      data: {
        ...table,
        restaurantId: restaurant.id,
        status: TableStatus.AVAILABLE,
      },
    });
  }

  const drinksCategory = await prisma.menuCategory.create({
    data: {
      restaurantId: restaurant.id,
      name: "İçecekler",
      sortOrder: 1,
      isActive: true,
    },
  });

  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: restaurant.id,
        categoryId: drinksCategory.id,
        name: "cola",
        price: "50",
        isActive: true,
      },
      {
        restaurantId: restaurant.id,
        categoryId: drinksCategory.id,
        name: "kahve",
        price: "80",
        isActive: true,
      },
    ],
  });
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
