import { getTranslations } from "next-intl/server";

import { AdminPlaceholderPage } from "@/components/admin/admin-placeholder-page";

export default async function DashboardPage() {
  const t = await getTranslations("admin.pages.dashboard");

  return (
    <AdminPlaceholderPage
      description={t("description")}
      panels={t.raw("panels")}
      stats={t.raw("stats")}
      title={t("title")}
    />
  );
}
