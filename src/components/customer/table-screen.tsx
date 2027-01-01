"use client";

import { ConciergeBell, ReceiptText } from "lucide-react";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { paySelectedItems } from "@/app/[locale]/table/[tableCode]/actions";

type TableScreenProps = {
  labels: {
    emptyAccount: string;
    emptyAccountDesc: string;
    billCompleted: string;
    demoPaymentCompleted: string;
    generalTotal: string;
    notFoundTable: string;
    notFoundTableDesc: string;
    payThisAmount: string;
    paymentIntegrationLater: string;
    chooseQuantity: string;
    remaining: string;
    selectItemsToPay: string;
    selectedQuantity: string;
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
      paidQuantity: number;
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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedQuantities, setSelectedQuantities] = useState<
    Record<string, number>
  >({});
  const [paymentFeedback, setPaymentFeedback] = useState<string | null>(null);
  const remainingItems = useMemo(() => {
    if (!order) {
      return [];
    }

    return order.items
      .map((item) => {
        const remainingQuantity = Math.max(
          item.quantity - item.paidQuantity,
          0,
        );

        return {
          ...item,
          remainingQuantity,
          remainingTotal: remainingQuantity * Number(item.unitPrice),
        };
      })
      .filter((item) => item.remainingQuantity > 0);
  }, [order]);
  const remainingOrderTotal = remainingItems.reduce(
    (sum, item) => sum + item.remainingTotal,
    0,
  );
  const selectedItems = useMemo(() => {
    return remainingItems
      .map((item) => {
        const selectedQuantity = selectedQuantities[item.id] ?? 0;

        return {
          ...item,
          selectedQuantity,
          selectedTotal: selectedQuantity * Number(item.unitPrice),
        };
      })
      .filter((item) => item.selectedQuantity > 0);
  }, [selectedQuantities, remainingItems]);
  const selectedTotal = selectedItems.reduce(
    (sum, item) => sum + item.selectedTotal,
    0,
  );
  const totalSelectedQuantity = selectedItems.reduce(
    (sum, item) => sum + item.selectedQuantity,
    0,
  );
  const hasItems = remainingItems.length > 0;
  const hasOriginalItems = Boolean(order && order.items.length > 0);

  function setItemQuantity(itemId: string, quantity: number) {
    setPaymentFeedback(null);
    const item = remainingItems.find(
      (remainingItem) => remainingItem.id === itemId,
    );

    if (!item) {
      return;
    }

    const nextQuantity = Math.min(
      Math.max(quantity, 0),
      item.remainingQuantity,
    );

    setSelectedQuantities((current) => {
      const next = { ...current };

      if (nextQuantity === 0) {
        delete next[itemId];
      } else {
        next[itemId] = nextQuantity;
      }

      return next;
    });
  }

  function markSelectedItemsAsPaid() {
    const paymentItems = selectedItems.map((item) => ({
      orderItemId: item.id,
      quantity: item.selectedQuantity,
    }));

    startTransition(async () => {
      await paySelectedItems(paymentItems);
      setSelectedQuantities({});
      setPaymentFeedback(labels.demoPaymentCompleted);
      router.refresh();
    });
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
    <main className="min-h-screen bg-neutral-100 text-neutral-950">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-white px-5 py-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <ConciergeBell className="size-9 rounded-xl bg-[#ffb578] p-1.5" />PayMasa
          </span>
          <LocaleSwitcher />
        </div>
        <header className="rounded-3xl bg-neutral-950 p-6 text-white">
          <p className="text-sm font-medium text-[#ffca9f]">
            {restaurantName}
          </p>
          <h1 className="display mt-2 text-4xl tracking-tight">
            {tableName ?? tableCode}
          </h1>
          <p className="mt-2 text-sm font-medium text-white/80">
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

          {!hasOriginalItems ? (
            <div className="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-9 text-center">
              <ReceiptText className="mx-auto mb-4 size-12 rounded-full bg-[#e2ede3] p-3" />
              <p className="text-lg font-semibold">{labels.emptyAccount}</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                {labels.emptyAccountDesc}
              </p>
            </div>
          ) : !hasItems ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-lg font-semibold text-emerald-800">
                {labels.billCompleted}
              </p>
            </div>
          ) : order ? (
            <div className="mt-4 divide-y divide-neutral-100 rounded-lg border border-neutral-200">
              {remainingItems.map((item) => {
                const selectedQuantity = selectedQuantities[item.id] ?? 0;
                const isSelected = selectedQuantity > 0;

                return (
                  <div
                    className={`block w-full p-4 text-left ${
                      isSelected ? "bg-emerald-50" : "bg-white"
                    }`}
                    key={item.id}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-base font-semibold">{item.name}</p>
                        <p className="mt-1 text-sm text-neutral-500">
                          {labels.remaining}: {item.remainingQuantity} x{" "}
                          {formatMoney(item.unitPrice)}
                        </p>
                      </div>
                      <p className="text-base font-semibold">
                        {formatMoney(String(item.remainingTotal))}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-neutral-600">
                        {labels.chooseQuantity}
                      </p>
                      <div className="flex h-10 items-center rounded-md border border-neutral-200 bg-white">
                        <button
                          className="h-10 w-10 text-lg font-semibold text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={selectedQuantity === 0}
                          onClick={() =>
                            setItemQuantity(item.id, selectedQuantity - 1)
                          }
                          type="button"
                        >
                          -
                        </button>
                        <span className="min-w-10 text-center text-sm font-semibold text-neutral-950">
                          {selectedQuantity}
                        </span>
                        <button
                          className="h-10 w-10 text-lg font-semibold text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={selectedQuantity >= item.remainingQuantity}
                          onClick={() =>
                            setItemQuantity(item.id, selectedQuantity + 1)
                          }
                          type="button"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>

        {hasOriginalItems && order ? (
          <footer className="sticky bottom-0 -mx-5 border-t border-neutral-200 bg-white px-5 py-4">
            {hasItems ? (
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-neutral-500">
                  {labels.generalTotal}
                </p>
                <p className="text-3xl font-semibold tracking-tight">
                  {formatMoney(String(remainingOrderTotal))}
                </p>
              </div>
            ) : null}
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
              <h2 className="text-base font-semibold text-neutral-950">
                {labels.splitBill}
              </h2>
              {paymentFeedback ? (
                <p className="mt-2 rounded-md bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                  {paymentFeedback}
                </p>
              ) : null}
              {selectedItems.length === 0 ? (
                <p className="mt-2 text-sm text-neutral-600">
                  {labels.selectItemsToPay}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600">
                      {labels.selectedQuantity}
                    </span>
                    <span className="font-semibold">
                      {totalSelectedQuantity}
                    </span>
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
                    disabled={isPending}
                    onClick={markSelectedItemsAsPaid}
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
