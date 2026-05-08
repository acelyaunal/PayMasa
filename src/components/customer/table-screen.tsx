"use client";

import { useMemo, useState } from "react";

type TableScreenProps = {
  labels: {
    emptyAccount: string;
    emptyAccountDesc: string;
    generalTotal: string;
    notFoundTable: string;
    notFoundTableDesc: string;
    payThisAmount: string;
    paymentIntegrationLater: string;
    selectItemsToPay: string;
    selectedItem: string;
    selectedTotal: string;
    splitBill: string;
    tableAccount: string;
    tableCode: string;
  };
  restaurantName?: string;
  tableName?: string | null;
  tableCode?: string;
  order: {
    status: string;
    totalAmount: string;
    items: Array<{
      id: string;
      name: string;
      quantity: number;
      unitPrice: string;
      totalPrice: string;
    }>;
  } | null;
  state: "not-found" | "no-order" | "order";
};

function formatMoney(value: string) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(Number(value));
}

export function TableScreen({
  restaurantName,
  tableName,
  tableCode,
  order,
  state,
  labels,
}: TableScreenProps) {
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const selectedItems = useMemo(() => {
    if (!order) {
      return [];
    }

    return order.items.filter((item) => selectedItemIds.includes(item.id));
  }, [order, selectedItemIds]);
  const selectedTotal = selectedItems.reduce(
    (sum, item) => sum + Number(item.totalPrice),
    0,
  );
  const hasItems = Boolean(order && order.items.length > 0);

  function toggleItem(itemId: string) {
    setSelectedItemIds((current) =>
      current.includes(itemId)
        ? current.filter((selectedId) => selectedId !== itemId)
        : [...current, itemId],
    );
  }

  if (state === "not-found") {
    return (
      <main className="min-h-screen bg-white px-5 py-6 text-neutral-950">
        <section className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-md flex-col justify-center">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-6 text-center">
            <p className="text-sm font-medium text-neutral-500">PayMasa</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              {labels.notFoundTable}
            </h1>
            <p className="mt-4 text-sm leading-6 text-neutral-600">
              {labels.notFoundTableDesc}
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 py-6">
        <header className="rounded-lg border border-neutral-200 bg-neutral-50 p-5">
          <p className="text-sm font-medium text-neutral-500">
            {restaurantName}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            {tableName ?? tableCode}
          </h1>
          <p className="mt-2 text-sm font-medium text-neutral-500">
            {labels.tableCode}: {tableCode}
          </p>
        </header>

        <section className="mt-6 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{labels.tableAccount}</h2>
            {hasItems && order ? (
              <span className="rounded-md bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                {order.status}
              </span>
            ) : null}
          </div>

          {!hasItems ? (
            <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-5">
              <p className="text-lg font-semibold">{labels.emptyAccount}</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                {labels.emptyAccountDesc}
              </p>
            </div>
          ) : order ? (
            <div className="mt-4 divide-y divide-neutral-100 rounded-lg border border-neutral-200">
              {order.items.map((item) => {
                const isSelected = selectedItemIds.includes(item.id);

                return (
                  <button
                    className={`block w-full p-4 text-left ${
                      isSelected ? "bg-emerald-50" : "bg-white"
                    }`}
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-3">
                        <span
                          className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-600"
                              : "border-neutral-300 bg-white"
                          }`}
                        >
                          {isSelected ? (
                            <span className="h-2 w-2 rounded-full bg-white" />
                          ) : null}
                        </span>
                        <div>
                      <p className="text-base font-semibold">{item.name}</p>
                      <p className="mt-1 text-sm text-neutral-500">
                        {item.quantity} x {formatMoney(item.unitPrice)}
                      </p>
                        </div>
                    </div>
                    <p className="text-base font-semibold">
                      {formatMoney(item.totalPrice)}
                    </p>
                  </div>
                  </button>
                );
              })}
            </div>
          ) : null}
        </section>

        {hasItems && order ? (
          <footer className="sticky bottom-0 -mx-5 border-t border-neutral-200 bg-white px-5 py-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-neutral-500">
                {labels.generalTotal}
              </p>
              <p className="text-3xl font-semibold tracking-tight">
                {formatMoney(order.totalAmount)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
              <h2 className="text-base font-semibold text-neutral-950">
                {labels.splitBill}
              </h2>
              {selectedItems.length === 0 ? (
                <p className="mt-2 text-sm text-neutral-600">
                  {labels.selectItemsToPay}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600">
                      {labels.selectedItem}
                    </span>
                    <span className="font-semibold">{selectedItems.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">
                      {labels.selectedTotal}
                    </span>
                    <span className="text-xl font-semibold">
                      {formatMoney(String(selectedTotal))}
                    </span>
                  </div>
                  <button
                    className="h-11 w-full rounded-md bg-neutral-950 px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                    disabled
                    type="button"
                  >
                    {labels.payThisAmount}
                  </button>
                </div>
              )}
              <p className="mt-3 text-xs leading-5 text-neutral-500">
                {labels.paymentIntegrationLater}
              </p>
            </div>
          </footer>
        ) : null}
      </section>
    </main>
  );
}
