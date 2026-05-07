import { AdminShell } from "@/components/admin/admin-shell";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import type { Locale } from "@/i18n/routing";
import { getDictionary } from "@/lib/i18n";

type AdminLayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <AdminShell
      labels={{
        brand: "PayMasa",
        restaurant: "Demo Cafe",
        status: dict.readyArchitecture,
        nav: {
          dashboard: dict.dashboard,
          tables: dict.tables,
          menu: dict.menu,
          orders: dict.openAccount,
          payments: dict.payments,
          settings: dict.settings,
        },
      }}
      headerAction={<LocaleSwitcher />}
      locale={locale as Locale}
    >
      {children}
    </AdminShell>
  );
}
