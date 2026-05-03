import { getTranslations } from "next-intl/server";

import { AdminShell } from "@/components/admin/admin-shell";
import type { Locale } from "@/i18n/routing";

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
  const t = await getTranslations("admin");

  return (
    <AdminShell
      labels={{
        brand: t("brand"),
        restaurant: t("restaurant"),
        status: t("status"),
        nav: {
          dashboard: t("nav.dashboard"),
          tables: t("nav.tables"),
          menu: t("nav.menu"),
          orders: t("nav.orders"),
          payments: t("nav.payments"),
          settings: t("nav.settings"),
        },
      }}
      locale={locale as Locale}
    >
      {children}
    </AdminShell>
  );
}
