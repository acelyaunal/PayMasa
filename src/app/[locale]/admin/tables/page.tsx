import type { TableStatus } from "@prisma/client";

import { TableCustomerLink } from "@/components/admin/table-customer-link";
import { TableQr } from "@/components/admin/table-qr";
import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

import { createTable } from "./actions";

export const dynamic = "force-dynamic";

type TablesPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

const statusClasses: Record<TableStatus, string> = {
  AVAILABLE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  OCCUPIED: "border-amber-200 bg-amber-50 text-amber-700",
  NEEDS_CLEANING: "border-neutral-200 bg-neutral-100 text-neutral-700",
};

export default async function TablesPage({ params }: TablesPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const statusLabels: Record<TableStatus, string> = {
    AVAILABLE: dict.available,
    OCCUPIED: dict.occupied,
    NEEDS_CLEANING: dict.needsCleaning,
  };
  const restaurant = await getDemoRestaurant();
  const tables = await prisma.table.findMany({
    where: { restaurantId: restaurant.id },
    orderBy: [{ createdAt: "asc" }],
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
            {dict.tables}
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-neutral-600">
            {dict.tablesDesc}
          </p>
        </div>

        <form
          action={createTable}
          className="flex w-full flex-col gap-2 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm sm:max-w-md sm:flex-row"
        >
          <input name="locale" type="hidden" value={locale} />
          <label className="sr-only" htmlFor="table-name">
            {dict.tableName}
          </label>
          <input
            className="h-10 flex-1 rounded-md border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400"
            id="table-name"
            name="name"
            placeholder={dict.newTablePlaceholder}
            required
            type="text"
          />
          <button
            className="h-10 rounded-md bg-neutral-950 px-4 text-sm font-semibold text-white"
            type="submit"
          >
            {dict.addTable}
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div className="grid grid-cols-12 border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          <div className="col-span-3">{dict.tableName}</div>
          <div className="col-span-2">{dict.tableCode}</div>
          <div className="col-span-5">{dict.customerLink}</div>
          <div className="col-span-2 text-right">{dict.status}</div>
        </div>

        {tables.length === 0 ? (
          <div className="px-4 py-8 text-sm text-neutral-500">
            {dict.emptyTables}
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {tables.map((table) => {
              const customerPath = `/${locale}/table/${table.code}`;

              return (
                <div
                  className="grid grid-cols-12 items-center gap-3 px-4 py-4"
                  key={table.id}
                >
                  <div className="col-span-12 sm:col-span-3">
                    <p className="font-medium text-neutral-950">
                      {table.name ?? dict.unnamedTable}
                  </p>
                </div>
                <div className="col-span-6 sm:col-span-2">
                  <code className="rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700">
                    {table.code}
                  </code>
                </div>
                <div className="col-span-12 sm:col-span-5">
                  <div className="flex flex-col gap-2">
                    <TableCustomerLink
                      labels={{ copied: dict.copied, copy: dict.copy }}
                      path={customerPath}
                    />
                    <TableQr
                      labels={{
                        close: dict.close,
                        qrShow: dict.qrShow,
                        qrTitle: dict.qrTitle,
                        unnamedTable: dict.unnamedTable,
                      }}
                      tableName={table.name ?? undefined}
                      url={customerPath}
                    />
                  </div>
                </div>
                <div className="col-span-6 text-right sm:col-span-2">
                  <span
                    className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${statusClasses[table.status]}`}
                  >
                      {statusLabels[table.status]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
