import { AdminPlaceholderPage } from "@/components/admin/admin-placeholder-page";
import { getDictionary } from "@/lib/i18n";

type PaymentsPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function PaymentsPage({ params }: PaymentsPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <AdminPlaceholderPage
      description={dict.paymentsDesc}
      panels={[
        dict.paymentRecords,
        dict.successfulTransactions,
        dict.pendingTransactions,
      ]}
      stats={["MANUAL", "IYZICO", "PAYTR"]}
      title={dict.payments}
    />
  );
}
