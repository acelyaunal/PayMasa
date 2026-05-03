import { getTranslations } from "next-intl/server";

import { TableScreen } from "@/components/customer/table-screen";
type TablePageProps = {
  params: Promise<{
    locale: string;
    tableCode: string;
  }>;
};

export default async function TablePage({ params }: TablePageProps) {
  const { tableCode } = await params;
  const t = await getTranslations("customer");

  return (
    <TableScreen
      labels={{
        title: t("title"),
        table: t("table"),
        subtitle: t("subtitle"),
        openOrder: t("openOrder"),
        items: t.raw("items"),
        total: t("total"),
        paymentNotice: t("paymentNotice"),
        action: t("action"),
      }}
      tableCode={tableCode}
    />
  );
}
