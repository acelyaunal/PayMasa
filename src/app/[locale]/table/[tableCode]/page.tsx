import { OrderStatus } from "@prisma/client";

import { TableScreen } from "@/components/customer/table-screen";
import { prisma } from "@/lib/prisma";

type TablePageProps = {
  params: Promise<{
    locale: string;
    tableCode: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function TablePage({ params }: TablePageProps) {
  const { tableCode } = await params;
  const table = await prisma.table.findFirst({
    where: { code: tableCode },
    include: {
      restaurant: true,
    },
  });

  if (!table) {
    return <TableScreen order={null} state="not-found" />;
  }

  const order = await prisma.order.findFirst({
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

  return (
    <TableScreen
      order={
        order
          ? {
              status: order.status,
              totalAmount: String(order.totalAmount),
              items: order.items.map((item) => ({
                id: item.id,
                name: item.name,
                quantity: item.quantity,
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
