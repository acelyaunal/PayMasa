import { getTranslations } from "next-intl/server";

import { AdminPlaceholderPage } from "@/components/admin/admin-placeholder-page";

export default async function SettingsPage() {
  const t = await getTranslations("admin.pages.settings");

  return (
    <AdminPlaceholderPage
      description={t("description")}
      panels={t.raw("panels")}
      stats={t.raw("stats")}
      title={t("title")}
    />
  );
}
