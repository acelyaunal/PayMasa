import { AdminPlaceholderPage } from "@/components/admin/admin-placeholder-page";
import { getDictionary } from "@/lib/i18n";

type SettingsPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function SettingsPage({ params }: SettingsPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <AdminPlaceholderPage
      description={dict.settingsDesc}
      panels={[dict.restaurantInfo, dict.teamMembers, dict.applicationSettings]}
      stats={[dict.restaurant, dict.members, dict.language]}
      title={dict.settings}
    />
  );
}
