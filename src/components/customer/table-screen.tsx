type TableScreenProps = {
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
}: TableScreenProps) {
  if (state === "not-found") {
    return (
      <main className="min-h-screen bg-white px-5 py-6 text-neutral-950">
        <section className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-md flex-col justify-center">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-6 text-center">
            <p className="text-sm font-medium text-neutral-500">PayMasa</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              Masa bulunamadı
            </h1>
            <p className="mt-4 text-sm leading-6 text-neutral-600">
              QR veya NFC etiketi geçersiz olabilir. Lütfen işletme ekibiyle
              iletişime geçin.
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
            Masa kodu: {tableCode}
          </p>
        </header>

        <section className="mt-6 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Masa hesabı</h2>
            {order ? (
              <span className="rounded-md bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                {order.status}
              </span>
            ) : null}
          </div>

          {state === "no-order" || !order ? (
            <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-5">
              <p className="text-lg font-semibold">Henüz hesap açılmamış</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Bu masa için açık hesap bulunmuyor.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-neutral-100 rounded-lg border border-neutral-200">
              {order.items.map((item) => (
                <div className="p-4" key={item.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold">{item.name}</p>
                      <p className="mt-1 text-sm text-neutral-500">
                        {item.quantity} x {formatMoney(item.unitPrice)}
                      </p>
                    </div>
                    <p className="text-base font-semibold">
                      {formatMoney(item.totalPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="sticky bottom-0 -mx-5 border-t border-neutral-200 bg-white px-5 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-neutral-500">Genel toplam</p>
            <p className="text-3xl font-semibold tracking-tight">
              {formatMoney(order?.totalAmount ?? "0")}
            </p>
          </div>
        </footer>
      </section>
    </main>
  );
}
