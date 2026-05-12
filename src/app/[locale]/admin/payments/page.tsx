import { PaymentStatus } from "@prisma/client";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

type PaymentsPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

const statusClasses: Record<PaymentStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  SUCCESS: "border-emerald-200 bg-emerald-50 text-emerald-700",
  FAILED: "border-red-200 bg-red-50 text-red-700",
  REFUNDED: "border-neutral-200 bg-neutral-100 text-neutral-700",
};

function formatMoney(value: string) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(Number(value));
}

function formatDate(value: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default async function PaymentsPage({ params }: PaymentsPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const restaurant = await getDemoRestaurant();
  const payments = await prisma.payment.findMany({
    where: { restaurantId: restaurant.id },
    include: {
      order: {
        include: {
          table: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const statusLabels: Record<PaymentStatus, string> = {
    PENDING: dict.pendingTransactions,
    SUCCESS: dict.success,
    FAILED: "FAILED",
    REFUNDED: "REFUNDED",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          {dict.payments}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-600">
          {dict.paymentsDesc}
        </p>
      </section>

      <section className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div className="grid grid-cols-12 border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          <div className="col-span-4 sm:col-span-2">{dict.paymentAmount}</div>
          <div className="hidden sm:col-span-2 sm:block">
            {dict.paymentMethod}
          </div>
          <div className="col-span-4 sm:col-span-2">{dict.paymentStatus}</div>
          <div className="col-span-4 sm:col-span-3">{dict.table}</div>
          <div className="hidden text-right sm:col-span-3 sm:block">
            {dict.date}
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="px-4 py-8 text-sm text-neutral-500">
            {dict.paymentsDesc}
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {payments.map((payment) => (
              <div
                className="grid grid-cols-12 items-center gap-3 px-4 py-4 text-sm"
                key={payment.id}
              >
                <div className="col-span-4 font-semibold text-neutral-950 sm:col-span-2">
                  {formatMoney(String(payment.amount))}
                </div>
                <div className="hidden text-neutral-700 sm:col-span-2 sm:block">
                  {payment.method === "DEMO"
                    ? dict.demoPayment
                    : payment.method}
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <span
                    className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${statusClasses[payment.status]}`}
                  >
                    {statusLabels[payment.status]}
                  </span>
                </div>
                <div className="col-span-4 text-neutral-700 sm:col-span-3">
                  {payment.order.table.name ?? payment.order.table.code}
                </div>
                <div className="col-span-12 text-neutral-500 sm:col-span-3 sm:text-right">
                  {formatDate(payment.createdAt, locale)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
