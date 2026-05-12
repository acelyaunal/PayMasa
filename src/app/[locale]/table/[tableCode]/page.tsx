import { OrderStatus } from "@prisma/client";

import { TableScreen } from "@/components/customer/table-screen";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

type TablePageProps = {
  params: Promise<{
    locale: string;
    tableCode: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function TablePage({ params }: TablePageProps) {
  const { locale, tableCode } = await params;
  const dict = getDictionary(locale);
  const table = await prisma.table.findFirst({
    where: { code: tableCode },
    include: {
      restaurant: true,
    },
  });

  if (!table) {
    return (
      <TableScreen
        labels={{
          emptyAccount: dict.emptyAccount,
          emptyAccountDesc: dict.emptyAccountDesc,
          billCompleted: dict.billCompleted,
          demoPaymentCompleted: dict.demoPaymentCompleted,
          generalTotal: dict.generalTotal,
          notFoundTable: dict.notFoundTable,
          notFoundTableDesc: dict.notFoundTableDesc,
          payThisAmount: dict.payThisAmount,
          paymentIntegrationLater: dict.paymentIntegrationLater,
          chooseQuantity: dict.chooseQuantity,
          remaining: dict.remaining,
          selectItemsToPay: dict.selectItemsToPay,
          selectedQuantity: dict.selectedQuantity,
          selectedTotal: dict.selectedTotal,
          splitBill: dict.splitBill,
          tableAccount: dict.tableAccount,
          tableCode: dict.tableCode,
        }}
        order={null}
        state="not-found"
      />
    );
  }

  let order = await prisma.order.findFirst({
    where: {
      tableId: table.id,
      restaurantId: table.restaurantId,
      status: {
        in: [OrderStatus.OPEN, OrderStatus.PARTIALLY_PAID],
      },
    },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const paidOrder = order
    ? null
    : await prisma.order.findFirst({
        where: {
          tableId: table.id,
          restaurantId: table.restaurantId,
          status: OrderStatus.PAID,
        },
        include: {
          items: {
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { updatedAt: "desc" },
      });

  if (
    paidOrder &&
    paidOrder.items.length > 0 &&
    paidOrder.items.every((item) => item.paidQuantity >= item.quantity)
  ) {
    order = paidOrder;
  }

  return (
    <TableScreen
      labels={{
        emptyAccount: dict.emptyAccount,
        emptyAccountDesc: dict.emptyAccountDesc,
        billCompleted: dict.billCompleted,
        demoPaymentCompleted: dict.demoPaymentCompleted,
        generalTotal: dict.generalTotal,
        notFoundTable: dict.notFoundTable,
        notFoundTableDesc: dict.notFoundTableDesc,
        payThisAmount: dict.payThisAmount,
        paymentIntegrationLater: dict.paymentIntegrationLater,
        chooseQuantity: dict.chooseQuantity,
        remaining: dict.remaining,
        selectItemsToPay: dict.selectItemsToPay,
        selectedQuantity: dict.selectedQuantity,
        selectedTotal: dict.selectedTotal,
        splitBill: dict.splitBill,
        tableAccount: dict.tableAccount,
        tableCode: dict.tableCode,
      }}
      order={
        order
          ? {
              status: order.status,
              totalAmount: String(order.totalAmount),
              items: order.items.map((item) => ({
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                paidQuantity: item.paidQuantity,
                unitPrice: String(item.unitPrice),
                totalPrice: String(item.totalPrice),
              })),
            }
          : null
      }
      restaurantName={table.restaurant.name}
      state={order ? "order" : "no-order"}
      tableCode={tableCode}
      tableName={table.name}
    />
  );
}
