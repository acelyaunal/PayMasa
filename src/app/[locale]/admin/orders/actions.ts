"use server";

import { OrderStatus, Prisma, TableStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { prisma } from "@/lib/prisma";

const openOrderStatuses = [OrderStatus.OPEN, OrderStatus.PARTIALLY_PAID];

function getLocale(formData: FormData) {
  return String(formData.get("locale") ?? "tr");
}

async function updateOrderTotal(orderId: string) {
  const orderItems = await prisma.orderItem.findMany({
    where: { orderId },
    select: { totalPrice: true },
  });

  const total = orderItems.reduce(
    (sum, item) => sum.plus(item.totalPrice),
    new Prisma.Decimal(0),
  );

  await prisma.order.update({
    where: { id: orderId },
    data: { totalAmount: total },
  });

  return total;
}

export async function getOrCreateOpenOrder(tableId: string) {
  const restaurant = await getDemoRestaurant();
  const table = await prisma.table.findFirst({
    where: {
      id: tableId,
      restaurantId: restaurant.id,
    },
  });

  if (!table) {
    return null;
  }

  const existingOrder = await prisma.order.findFirst({
    where: {
      restaurantId: restaurant.id,
      tableId: table.id,
      status: { in: openOrderStatuses },
    },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  await prisma.table.update({
    where: { id: table.id },
    data: { status: TableStatus.OCCUPIED },
  });

  if (existingOrder) {
    return existingOrder;
  }

  return prisma.order.create({
    data: {
      restaurantId: restaurant.id,
      tableId: table.id,
      status: OrderStatus.OPEN,
    },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function addItemToOrder(formData: FormData) {
  const tableId = String(formData.get("tableId") ?? "").trim();
  const menuItemId = String(formData.get("menuItemId") ?? "").trim();
  const locale = getLocale(formData);

  if (!tableId || !menuItemId) {
    return;
  }

  const restaurant = await getDemoRestaurant();
  const menuItem = await prisma.menuItem.findFirst({
    where: {
      id: menuItemId,
      restaurantId: restaurant.id,
      isActive: true,
    },
  });

  if (!menuItem) {
    return;
  }

  const order = await getOrCreateOpenOrder(tableId);

  if (!order) {
    return;
  }

  const existingItem = await prisma.orderItem.findFirst({
    where: {
      orderId: order.id,
      menuItemId: menuItem.id,
    },
  });

  if (existingItem) {
    const quantity = existingItem.quantity + 1;

    await prisma.orderItem.update({
      where: { id: existingItem.id },
      data: {
        quantity,
        totalPrice: menuItem.price.mul(quantity),
      },
    });
  } else {
    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        menuItemId: menuItem.id,
        name: menuItem.name,
        quantity: 1,
        unitPrice: menuItem.price,
        totalPrice: menuItem.price,
      },
    });
  }

  await updateOrderTotal(order.id);

  revalidatePath(`/${locale}/admin/orders`);
  revalidatePath(`/${locale}/admin/dashboard`);
  revalidatePath(`/${locale}/admin/tables`);
}

export async function closeOrder(formData: FormData) {
  const orderId = String(formData.get("orderId") ?? "").trim();
  const tableId = String(formData.get("tableId") ?? "").trim();
  const tableCode = String(formData.get("tableCode") ?? "").trim();
  const locale = getLocale(formData);

  if (!orderId || !tableId) {
    return;
  }

  const restaurant = await getDemoRestaurant();
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      tableId,
      restaurantId: restaurant.id,
    },
  });

  if (
    !order ||
    order.status === OrderStatus.PAID ||
    order.status === OrderStatus.CANCELLED
  ) {
    return;
  }

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.PAID },
    }),
    prisma.table.update({
      where: { id: tableId },
      data: { status: TableStatus.AVAILABLE },
    }),
  ]);

  revalidatePath(`/${locale}/admin/orders`);
  revalidatePath(`/${locale}/admin/dashboard`);
  revalidatePath(`/${locale}/admin/tables`);

  if (tableCode) {
    revalidatePath(`/${locale}/table/${tableCode}`);
  }
}
