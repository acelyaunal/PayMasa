import { OrderStatus, PaymentStatus, TableStatus } from "@prisma/client";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type DashboardPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(value);
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const restaurant = await getDemoRestaurant();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [
    totalTables,
    occupiedTables,
    availableTables,
    openPaymentOrders,
    successfulPaymentCount,
    successfulPaymentTotal,
    todaySuccessfulPaymentTotal,
  ] = await Promise.all([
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
    prisma.payment.count({
      where: {
        restaurantId: restaurant.id,
        status: PaymentStatus.SUCCESS,
      },
    }),
    prisma.payment.aggregate({
      where: {
        restaurantId: restaurant.id,
        status: PaymentStatus.SUCCESS,
      },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: {
        restaurantId: restaurant.id,
        status: PaymentStatus.SUCCESS,
        createdAt: {
          gte: today,
        },
      },
      _sum: { amount: true },
    }),
  ]);

  const metrics = [
    { label: dict.totalTables, value: totalTables },
    { label: dict.occupiedTables, value: occupiedTables },
    { label: dict.availableTables, value: availableTables },
    { label: dict.paidWaitingOrders, value: openPaymentOrders },
    { label: dict.successfulPayments, value: successfulPaymentCount },
    {
      label: dict.totalSuccessfulPayments,
      value: formatMoney(Number(successfulPaymentTotal._sum.amount ?? 0)),
    },
    {
      label: dict.todayPayments,
      value: formatMoney(Number(todaySuccessfulPaymentTotal._sum.amount ?? 0)),
    },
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
