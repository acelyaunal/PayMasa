import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import type { Locale } from "@/i18n/routing";

type HomePageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function LocaleHomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const t = await getTranslations("home");

  return (
    <main className="min-h-screen bg-neutral-50 px-5 py-6 text-neutral-950">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl flex-col">
        <header className="flex items-center justify-between">
          <p className="text-lg font-semibold">PayMasa</p>
          <LocaleSwitcher locale={locale as Locale} />
        </header>

        <section className="flex flex-1 flex-col justify-center py-14">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-5 text-base leading-7 text-neutral-600 sm:text-lg">
              {t("subtitle")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                className="rounded-md bg-neutral-950 px-5 py-3 text-center text-sm font-semibold text-white"
                href={`/${locale}/admin/dashboard`}
              >
                {t("adminCta")}
              </Link>
              <Link
                className="rounded-md border border-neutral-300 bg-white px-5 py-3 text-center text-sm font-semibold text-neutral-900"
                href={`/${locale}/table/A1`}
              >
                {t("tableCta")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
