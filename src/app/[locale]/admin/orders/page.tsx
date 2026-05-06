import { OrderStatus, type Prisma, type TableStatus } from "@prisma/client";
import Link from "next/link";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

import { addItemToOrder, closeOrder } from "./actions";

export const dynamic = "force-dynamic";

type OrdersPageProps = {
  params: Promise<{
    locale: string;
  }>;
  searchParams: Promise<{
    tableId?: string;
  }>;
};

type OpenOrder = Prisma.OrderGetPayload<{
  include: {
    items: true;
  };
}> | null;

type ActiveMenuItem = Prisma.MenuItemGetPayload<{
  include: {
    category: true;
  };
}>;

function formatMoney(value: Prisma.Decimal | number | string) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(Number(value));
}

function getOrderTotal(order: OpenOrder) {
  if (!order) {
    return 0;
  }

  return order.items.reduce((sum, item) => sum + Number(item.totalPrice), 0);
}

function ProductButton({
  item,
  labels,
  locale,
  tableId,
}: {
  item: ActiveMenuItem;
  labels: {
    uncategorized: string;
  };
  locale: string;
  tableId?: string;
}) {
  return (
    <form action={addItemToOrder}>
      <input name="locale" type="hidden" value={locale} />
      <input name="tableId" type="hidden" value={tableId ?? ""} />
      <input name="menuItemId" type="hidden" value={item.id} />
      <button
        className="w-full rounded-lg border border-neutral-200 bg-white p-3 text-left shadow-sm transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!tableId}
        type="submit"
      >
        <span className="block text-sm font-semibold text-neutral-950">
          {item.name}
        </span>
        <span className="mt-1 block text-xs text-neutral-500">
          {item.category?.name ?? labels.uncategorized}
        </span>
        <span className="mt-2 block text-sm font-medium text-neutral-900">
          {formatMoney(item.price)}
        </span>
      </button>
    </form>
  );
}

function CloseOrderForm({
  locale,
  label,
  orderId,
  tableCode,
  tableId,
}: {
  locale: string;
  label: string;
  orderId: string;
  tableCode: string;
  tableId: string;
}) {
  return (
    <form action={closeOrder} className="border-t border-neutral-200 px-4 py-4">
      <input name="locale" type="hidden" value={locale} />
      <input name="orderId" type="hidden" value={orderId} />
      <input name="tableId" type="hidden" value={tableId} />
      <input name="tableCode" type="hidden" value={tableCode} />
      <button
        className="h-10 rounded-md border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100"
        type="submit"
      >
        {label}
      </button>
    </form>
  );
}

export default async function OrdersPage({
  params,
  searchParams,
}: OrdersPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const statusLabels: Record<TableStatus, string> = {
    AVAILABLE: dict.available,
    OCCUPIED: dict.occupied,
    NEEDS_CLEANING: dict.needsCleaning,
  };
  const { tableId } = await searchParams;
  const restaurant = await getDemoRestaurant();
  const [tables, menuItems] = await Promise.all([
    prisma.table.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: [{ createdAt: "asc" }],
    }),
    prisma.menuItem.findMany({
      where: {
        restaurantId: restaurant.id,
        isActive: true,
      },
      include: { category: true },
      orderBy: [{ name: "asc" }],
    }),
  ]);

  const selectedTable = tableId
    ? tables.find((table) => table.id === tableId)
    : null;
  const order = selectedTable
    ? await prisma.order.findFirst({
        where: {
          restaurantId: restaurant.id,
          tableId: selectedTable.id,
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
      })
    : null;
  const total = getOrderTotal(order);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          {dict.openAccount}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-600">
          {dict.openAccountDesc}
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[260px_1fr_320px]">
        <aside className="rounded-lg border border-neutral-200 bg-white shadow-sm">
          <div className="border-b border-neutral-200 px-4 py-3">
            <h2 className="text-base font-semibold text-neutral-950">
              {dict.tables}
            </h2>
          </div>
          <div className="divide-y divide-neutral-100">
            {tables.map((table) => {
              const isSelected = table.id === selectedTable?.id;

              return (
                <Link
                  className={`block px-4 py-3 transition-colors ${
                    isSelected ? "bg-neutral-950 text-white" : "hover:bg-neutral-50"
                  }`}
                  href={`/${locale}/admin/orders?tableId=${table.id}`}
                  key={table.id}
                >
                  <span className="block text-sm font-semibold">
                    {table.name ?? dict.unnamedTable}
                  </span>
                  <span
                    className={`mt-1 block text-xs ${
                      isSelected ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    {table.code} · {statusLabels[table.status]}
                  </span>
                </Link>
              );
            })}
          </div>
        </aside>

        <main className="rounded-lg border border-neutral-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-4 py-3">
            <div>
              <h2 className="text-base font-semibold text-neutral-950">
                {selectedTable ? selectedTable.name : dict.selectTable}
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                {order ? `Order: ${order.id}` : dict.openOrderPreview}
              </p>
            </div>
            <span className="rounded-md bg-neutral-100 px-3 py-1 text-sm font-semibold text-neutral-900">
              {formatMoney(total)}
            </span>
          </div>

          {!selectedTable ? (
            <div className="px-4 py-10 text-sm text-neutral-500">
              {dict.selectTableDesc}
            </div>
          ) : !order ? (
            <div className="px-4 py-10 text-sm text-neutral-500">
              {dict.noOpenOrder}
            </div>
          ) : order.items.length === 0 ? (
            <div>
              <div className="px-4 py-10 text-sm text-neutral-500">
                {dict.emptyOrder}
              </div>
              <CloseOrderForm
                locale={locale}
                label={dict.closeOrder}
                orderId={order.id}
                tableCode={selectedTable.code}
                tableId={selectedTable.id}
              />
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {order.items.map((item) => (
                <div
                  className="grid gap-2 px-4 py-4 sm:grid-cols-[1fr_72px_110px_110px] sm:items-center"
                  key={item.id}
                >
                  <div>
                    <p className="font-medium text-neutral-950">{item.name}</p>
                  </div>
                  <p className="text-sm text-neutral-700">x {item.quantity}</p>
                  <p className="text-sm text-neutral-700">
                    {formatMoney(item.unitPrice)}
                  </p>
                  <p className="text-sm font-semibold text-neutral-950 sm:text-right">
                    {formatMoney(item.totalPrice)}
                  </p>
                </div>
              ))}
              <div className="flex items-center justify-between px-4 py-4">
                <p className="text-sm font-medium text-neutral-500">
                  {dict.generalTotal}
                </p>
                <p className="text-xl font-semibold text-neutral-950">
                  {formatMoney(total)}
                </p>
              </div>
              <CloseOrderForm
                locale={locale}
                label={dict.closeOrder}
                orderId={order.id}
                tableCode={selectedTable.code}
                tableId={selectedTable.id}
              />
            </div>
          )}
        </main>

        <aside className="rounded-lg border border-neutral-200 bg-white shadow-sm">
          <div className="border-b border-neutral-200 px-4 py-3">
            <h2 className="text-base font-semibold text-neutral-950">
              {dict.activeItems}
            </h2>
          </div>
          {menuItems.length === 0 ? (
            <div className="px-4 py-8 text-sm text-neutral-500">
              {dict.noActiveItems}
            </div>
          ) : (
            <div className="grid gap-2 p-3">
              {menuItems.map((item) => (
                <ProductButton
                  item={item}
                  key={item.id}
                  labels={{ uncategorized: dict.uncategorized }}
                  locale={locale}
                  tableId={selectedTable?.id}
                />
              ))}
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
