type AdminPlaceholderPageProps = {
  title: string;
  description: string;
  stats: string[];
  panels: string[];
};

export function AdminPlaceholderPage({
  title,
  description,
  stats,
  panels,
}: AdminPlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-600">
          {description}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
            key={stat}
          >
            <p className="text-sm font-medium text-neutral-600">{stat}</p>
            <p className="mt-3 h-2 w-24 rounded-full bg-neutral-200" />
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {panels.map((panel) => (
          <div
            className="min-h-52 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm"
            key={panel}
          >
            <h2 className="text-base font-semibold text-neutral-900">
              {panel}
            </h2>
            <div className="mt-5 space-y-3">
              <div className="h-3 w-full rounded-full bg-neutral-100" />
              <div className="h-3 w-5/6 rounded-full bg-neutral-100" />
              <div className="h-3 w-2/3 rounded-full bg-neutral-100" />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
