import Link from "next/link";

import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type AdminShellProps = {
  children: React.ReactNode;
  headerAction?: React.ReactNode;
  locale: Locale;
  labels: {
    brand: string;
    restaurant: string;
    status: string;
    nav: Record<string, string>;
  };
};

const navItems = [
  ["dashboard", "/admin/dashboard"],
  ["tables", "/admin/tables"],
  ["menu", "/admin/menu"],
  ["orders", "/admin/orders"],
  ["payments", "/admin/payments"],
  ["settings", "/admin/settings"],
] as const;

export function AdminShell({
  children,
  headerAction,
  locale,
  labels,
}: AdminShellProps) {
  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-950">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-neutral-200 bg-white px-5 py-6 lg:block">
        <div className="space-y-1">
          <p className="text-xl font-semibold">{labels.brand}</p>
          <p className="text-sm text-neutral-500">{labels.restaurant}</p>
        </div>
        <nav className="mt-8 space-y-1">
          {navItems.map(([key, href]) => (
            <Link
              className={cn(
                "block rounded-md px-3 py-2 text-sm font-medium text-neutral-700",
                "hover:bg-neutral-100 hover:text-neutral-950",
              )}
              href={`/${locale}${href}`}
              key={key}
            >
              {labels.nav[key]}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-base font-semibold">{labels.brand}</p>
              <p className="text-xs text-neutral-500 lg:hidden">
                {labels.restaurant}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                {labels.status}
              </span>
              {headerAction}
            </div>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {navItems.map(([key, href]) => (
              <Link
                className="shrink-0 rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700"
                href={`/${locale}${href}`}
                key={key}
              >
                {labels.nav[key]}
              </Link>
            ))}
          </nav>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
