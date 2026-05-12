"use server";

import {
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  Prisma,
  TableStatus,
} from "@prisma/client";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

const locales = ["tr", "en"];

type SelectedPaymentItem = {
  orderItemId: string;
  quantity: number;
};

function revalidateTableAndAdmin(tableCode: string) {
  for (const locale of locales) {
    revalidatePath(`/${locale}/table/${tableCode}`);
    revalidatePath(`/${locale}/admin/orders`);
    revalidatePath(`/${locale}/admin/payments`);
    revalidatePath(`/${locale}/admin/dashboard`);
    revalidatePath(`/${locale}/admin/tables`);
  }
}

export async function paySelectedItems(selectedItems: SelectedPaymentItem[]) {
  const selectedQuantityByItemId = new Map<string, number>();

  for (const item of selectedItems) {
    const orderItemId = item.orderItemId.trim();
    const quantity = Math.max(0, Math.floor(item.quantity));

    if (!orderItemId || quantity === 0) {
      continue;
    }

    selectedQuantityByItemId.set(
      orderItemId,
      (selectedQuantityByItemId.get(orderItemId) ?? 0) + quantity,
    );
  }

  const orderItemIds = Array.from(selectedQuantityByItemId.keys());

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

    const paymentAmountsByOrder = new Map<string, Prisma.Decimal>();

    for (const item of selectedItems) {
      const remainingQuantity = item.quantity - item.paidQuantity;
      const requestedQuantity = selectedQuantityByItemId.get(item.id) ?? 0;
      const payableQuantity = Math.min(requestedQuantity, remainingQuantity);

      if (payableQuantity > 0) {
        const currentAmount =
          paymentAmountsByOrder.get(item.orderId) ?? new Prisma.Decimal(0);
        paymentAmountsByOrder.set(
          item.orderId,
          currentAmount.plus(item.unitPrice.mul(payableQuantity)),
        );

        await tx.orderItem.update({
          where: { id: item.id },
          data: { paidQuantity: item.paidQuantity + payableQuantity },
        });
      }
    }

    const affectedOrders = new Map<
      string,
      {
        orderId: string;
        restaurantId: string;
        tableId: string;
        tableCode: string;
      }
    >();

    for (const item of selectedItems) {
      affectedOrders.set(item.orderId, {
        orderId: item.orderId,
        restaurantId: item.order.restaurantId,
        tableId: item.order.tableId,
        tableCode: item.order.table.code,
      });
    }

    for (const affectedOrder of affectedOrders.values()) {
      const paymentAmount = paymentAmountsByOrder.get(affectedOrder.orderId);

      if (paymentAmount && paymentAmount.gt(0)) {
        await tx.payment.create({
          data: {
            restaurantId: affectedOrder.restaurantId,
            orderId: affectedOrder.orderId,
            amount: paymentAmount,
            method: "DEMO",
            status: PaymentStatus.SUCCESS,
            provider: PaymentProvider.MANUAL,
          },
        });
      }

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
