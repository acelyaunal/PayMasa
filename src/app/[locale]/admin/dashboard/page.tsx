import { OrderStatus, TableStatus } from "@prisma/client";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type DashboardPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const restaurant = await getDemoRestaurant();
  const [totalTables, occupiedTables, availableTables, openPaymentOrders] =
    await Promise.all([
      prisma.table.count({
        where: { restaurantId: restaurant.id },
      }),
      prisma.table.count({
        where: {
          restaurantId: restaurant.id,
          status: TableStatus.OCCUPIED,
        },
      }),
      prisma.table.count({
        where: {
          restaurantId: restaurant.id,
          status: TableStatus.AVAILABLE,
        },
      }),
      prisma.order.count({
        where: {
          restaurantId: restaurant.id,
          status: {
            in: [OrderStatus.OPEN, OrderStatus.PARTIALLY_PAID],
          },
        },
      }),
    ]);

  const metrics = [
    { label: dict.totalTables, value: totalTables },
    { label: dict.occupiedTables, value: occupiedTables },
    { label: dict.availableTables, value: availableTables },
    { label: dict.paidWaitingOrders, value: openPaymentOrders },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          {dict.dashboard}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-600">
          {dict.dashboardDesc}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm"
            key={metric.label}
          >
            <p className="text-sm font-medium text-neutral-500">
              {metric.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
              {metric.value}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
