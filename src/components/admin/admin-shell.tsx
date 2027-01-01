"use client";

import { usePathname } from "next/navigation";
import { LayoutDashboard, LayoutGrid, Utensils, ReceiptText, Wallet, Settings, Store } from "lucide-react";
import { Brand } from "@/components/shared/brand";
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
  ["dashboard", "/admin/dashboard", LayoutDashboard],
  ["tables", "/admin/tables", LayoutGrid],
  ["menu", "/admin/menu", Utensils],
  ["orders", "/admin/orders", ReceiptText],
  ["payments", "/admin/payments", Wallet],
  ["settings", "/admin/settings", Settings],
] as const;

export function AdminShell({
  children,
  headerAction,
  locale,
  labels,
}: AdminShellProps) {
  const pathname = usePathname();
  const navigation = navItems.map(([key, href, Icon]) => {
    const url = `/${locale}${href}`;
    const active = pathname === url;
    return (
      <Link key={key} href={url} aria-current={active ? "page" : undefined}
        className={cn(
          "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold lg:gap-3",
          active ? "bg-neutral-950 text-white lg:bg-white/15 lg:text-[#ffca9f]" :
            "text-neutral-600 hover:bg-neutral-100 lg:text-white/80 lg:hover:bg-white/10"
        )}>
        <Icon size={18} />{labels.nav[key]}
      </Link>
    );
  });

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-950">
      <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto bg-neutral-950 px-5 py-7 text-white lg:block">
        <Brand locale={locale} />
        <nav className="mt-10 space-y-2">{navigation}</nav>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2">
            <div className="lg:hidden"><Brand locale={locale} /></div>
            <p className="hidden items-center gap-2 font-bold lg:flex">
              <Store size={19} />{labels.restaurant}
            </p>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:block">
                {labels.status}
              </span>
              {headerAction}
            </div>
          </div>
          <nav className="mt-4 flex gap-1 overflow-x-auto lg:hidden">{navigation}</nav>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
