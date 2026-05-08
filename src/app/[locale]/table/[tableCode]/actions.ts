"use server";

import { OrderStatus, TableStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

const locales = ["tr", "en"];

function revalidateTableAndAdmin(tableCode: string) {
  for (const locale of locales) {
    revalidatePath(`/${locale}/table/${tableCode}`);
    revalidatePath(`/${locale}/admin/orders`);
    revalidatePath(`/${locale}/admin/dashboard`);
    revalidatePath(`/${locale}/admin/tables`);
  }
}

export async function paySelectedItems(selectedOrderItemIds: string[]) {
  const orderItemIds = [...new Set(selectedOrderItemIds)]
    .map((id) => id.trim())
    .filter(Boolean);

  if (orderItemIds.length === 0) {
    return;
  }

  const affectedTables = await prisma.$transaction(async (tx) => {
    const selectedItems = await tx.orderItem.findMany({
      where: { id: { in: orderItemIds } },
      include: {
        order: {
          include: {
            table: true,
          },
        },
      },
    });

    if (selectedItems.length === 0) {
      return [];
    }

    for (const item of selectedItems) {
      const remainingQuantity = item.quantity - item.paidQuantity;

      if (remainingQuantity > 0) {
        await tx.orderItem.update({
          where: { id: item.id },
          data: { paidQuantity: item.quantity },
        });
      }
    }

    const affectedOrders = new Map<
      string,
      { orderId: string; tableId: string; tableCode: string }
    >();

    for (const item of selectedItems) {
      affectedOrders.set(item.orderId, {
        orderId: item.orderId,
        tableId: item.order.tableId,
        tableCode: item.order.table.code,
      });
    }

    for (const affectedOrder of affectedOrders.values()) {
      const orderItems = await tx.orderItem.findMany({
        where: { orderId: affectedOrder.orderId },
        select: {
          quantity: true,
          paidQuantity: true,
        },
      });
      const isFullyPaid =
        orderItems.length > 0 &&
        orderItems.every((item) => item.paidQuantity >= item.quantity);

      await tx.order.update({
        where: { id: affectedOrder.orderId },
        data: {
          status: isFullyPaid ? OrderStatus.PAID : OrderStatus.PARTIALLY_PAID,
        },
      });

      await tx.table.update({
        where: { id: affectedOrder.tableId },
        data: {
          status: isFullyPaid ? TableStatus.AVAILABLE : TableStatus.OCCUPIED,
        },
      });
    }

    return Array.from(affectedOrders.values()).map((order) => order.tableCode);
  });

  for (const tableCode of affectedTables) {
    revalidateTableAndAdmin(tableCode);
  }
}
