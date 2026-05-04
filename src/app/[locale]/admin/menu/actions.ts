"use server";

import { revalidatePath } from "next/cache";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { prisma } from "@/lib/prisma";

function getLocale(formData: FormData) {
  return String(formData.get("locale") ?? "tr");
}

export async function createMenuCategory(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const locale = getLocale(formData);

  if (!name) {
    return;
  }

  const restaurant = await getDemoRestaurant();

  await prisma.menuCategory.create({
    data: {
      restaurantId: restaurant.id,
      name,
    },
  });

  revalidatePath(`/${locale}/admin/menu`);
}

export async function createMenuItem(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const priceValue = String(formData.get("price") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const isActive = formData.get("isActive") === "on";
  const locale = getLocale(formData);
  const price = Number(priceValue);

  if (!name || !categoryId || !Number.isFinite(price) || price < 0) {
    return;
  }

  const restaurant = await getDemoRestaurant();
  const category = await prisma.menuCategory.findFirst({
    where: {
      id: categoryId,
      restaurantId: restaurant.id,
    },
  });

  if (!category) {
    return;
  }

  await prisma.menuItem.create({
    data: {
      restaurantId: restaurant.id,
      categoryId: category.id,
      name,
      price: priceValue,
      isActive,
    },
  });

  revalidatePath(`/${locale}/admin/menu`);
}

export async function toggleMenuItemStatus(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "").trim();
  const nextIsActive = formData.get("nextIsActive") === "true";
  const locale = getLocale(formData);

  if (!itemId) {
    return;
  }

  const restaurant = await getDemoRestaurant();

  await prisma.menuItem.updateMany({
    where: {
      id: itemId,
      restaurantId: restaurant.id,
    },
    data: {
      isActive: nextIsActive,
    },
  });

  revalidatePath(`/${locale}/admin/menu`);
}
