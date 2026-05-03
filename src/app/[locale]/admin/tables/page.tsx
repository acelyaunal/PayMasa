import { getTranslations } from "next-intl/server";

import { AdminPlaceholderPage } from "@/components/admin/admin-placeholder-page";

export default async function TablesPage() {
  const t = await getTranslations("admin.pages.tables");

  return (
    <AdminPlaceholderPage
      description={t("description")}
      panels={t.raw("panels")}
      stats={t.raw("stats")}
      title={t("title")}
    />
  );
}
