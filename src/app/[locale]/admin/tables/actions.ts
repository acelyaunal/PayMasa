"use server";

import { revalidatePath } from "next/cache";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { prisma } from "@/lib/prisma";

export async function createTable(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const locale = String(formData.get("locale") ?? "tr");

  if (!name) {
    return;
  }

  const restaurant = await getDemoRestaurant();
  const code = `TBL-${Date.now().toString(36).toUpperCase()}`;

  await prisma.table.create({
    data: {
      restaurantId: restaurant.id,
      name,
      code,
    },
  });

  revalidatePath(`/${locale}/admin/tables`);
  revalidatePath(`/${locale}/admin/dashboard`);
}
