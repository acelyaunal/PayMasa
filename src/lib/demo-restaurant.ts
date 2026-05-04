import { prisma } from "@/lib/prisma";

export async function getDemoRestaurant() {
  return prisma.restaurant.upsert({
    where: { slug: "demo-cafe" },
    update: { name: "Demo Cafe" },
    create: {
      name: "Demo Cafe",
      slug: "demo-cafe",
    },
  });
}
