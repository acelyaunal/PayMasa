import Link from "next/link";
import { LayoutGrid, Users, CircleCheck, ReceiptText, BadgeCheck, Wallet, CalendarDays, ArrowUpRight } from "lucide-react";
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
    { Icon: LayoutGrid, page: "tables", label: dict.totalTables, value: totalTables },
    { Icon: Users, page: "tables", label: dict.occupiedTables, value: occupiedTables },
    { Icon: CircleCheck, page: "tables", label: dict.availableTables, value: availableTables },
    { Icon: ReceiptText, page: "orders", label: dict.paidWaitingOrders, value: openPaymentOrders },
    { Icon: BadgeCheck, page: "payments", label: dict.successfulPayments, value: successfulPaymentCount },
    {
      Icon: Wallet, page: "payments", label: dict.totalSuccessfulPayments,
      value: formatMoney(Number(successfulPaymentTotal._sum.amount ?? 0)),
    },
    {
      Icon: CalendarDays, page: "payments", label: dict.todayPayments,
      value: formatMoney(Number(todaySuccessfulPaymentTotal._sum.amount ?? 0)),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-2">
        <h1 className="display text-4xl tracking-tight text-neutral-950">
          {dict.dashboard}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-600">
          {dict.dashboardDesc}
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {metrics.map(({ Icon, label, value, page }, index) => (
          <Link href={`/${locale}/admin/${page}`} key={label}
            className={`group rounded-2xl border border-neutral-200 p-3 sm:p-5 shadow-sm hover:shadow-md ${
              index === 6 ? "bg-neutral-950 text-white col-span-2" : "bg-white"
            }`}>
            <div className="flex items-center justify-between">
              <span className={`grid size-10 place-items-center rounded-xl ${
                index === 6 ? "bg-[#ffb578] text-neutral-950" : "bg-neutral-100 text-neutral-900"
              }`}><Icon size={21} /></span>
              <ArrowUpRight size={18} className="opacity-50 group-hover:opacity-100" />
            </div>
            <p className="mt-3 text-sm sm:mt-5 font-medium opacity-80">{label}</p>
            <p className="mt-1 break-words text-2xl sm:text-3xl font-bold tracking-tight tabular-nums">{value}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
