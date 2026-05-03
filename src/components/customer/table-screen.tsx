type TableScreenProps = {
  tableCode: string;
  labels: {
    title: string;
    table: string;
    subtitle: string;
    openOrder: string;
    items: string[];
    total: string;
    paymentNotice: string;
    action: string;
  };
};

const prices = ["₺95", "₺180", "₺35"];

export function TableScreen({ tableCode, labels }: TableScreenProps) {
  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <section className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 py-6">
        <header className="rounded-lg border border-neutral-200 bg-neutral-50 p-5">
          <p className="text-sm font-medium text-neutral-500">{labels.table}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            {tableCode}
          </h1>
          <p className="mt-4 text-sm leading-6 text-neutral-600">
            {labels.subtitle}
          </p>
        </header>

        <section className="mt-6 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{labels.openOrder}</h2>
            <span className="rounded-md bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
              OPEN
            </span>
          </div>

          <div className="mt-4 divide-y divide-neutral-100 rounded-lg border border-neutral-200">
            {labels.items.map((item, index) => (
              <div className="flex items-center justify-between p-4" key={item}>
                <div>
                  <p className="font-medium">{item}</p>
                  <p className="mt-1 text-sm text-neutral-500">1 x</p>
                </div>
                <p className="font-semibold">{prices[index]}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="sticky bottom-0 -mx-5 border-t border-neutral-200 bg-white px-5 py-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-neutral-500">{labels.total}</p>
            <p className="text-2xl font-semibold">₺310</p>
          </div>
          <p className="mb-3 rounded-md bg-neutral-100 px-3 py-2 text-sm text-neutral-600">
            {labels.paymentNotice}
          </p>
          <button
            className="h-12 w-full rounded-md bg-neutral-950 px-4 text-sm font-semibold text-white"
            type="button"
          >
            {labels.action}
          </button>
        </footer>
      </section>
    </main>
  );
}
