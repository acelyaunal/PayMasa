import Link from "next/link";
import { ArrowRight, QrCode, ReceiptText, LayoutGrid, Smartphone, ConciergeBell } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Brand } from "@/components/shared/brand";

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const features = [QrCode, ReceiptText, LayoutGrid];

  return (
    <main lang={locale} className="mx-auto flex min-h-svh max-w-[1320px] flex-col px-[6%] xl:px-16">
      <header className="flex items-center justify-between border-b border-neutral-200 py-6">
        <Brand locale={locale} />
        <LocaleSwitcher />
      </header>
      <section className="grid flex-1 items-center gap-4 py-10 lg:grid-cols-2 lg:py-12">
        <div>
          <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em] text-[#995022]">
            <span className="h-0.5 w-8 bg-[#df783e]" />{t("eyebrow")}
          </p>
          <h1 className="display text-[clamp(2.5rem,8.9vw,5.25rem)] leading-[1.05] tracking-[-.055em] lg:text-[clamp(3.5rem,6vw,5.25rem)]">
            {t("title")}<br/><em className="text-[#21745c]">{t("accent")}</em>
          </h1>
          <p className="mt-6 max-w-[28rem] text-base leading-relaxed text-neutral-600 sm:text-lg">{t("subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="home-action bg-neutral-950 text-white hover:bg-[#21745c]" href={`/${locale}/admin/dashboard`}>
              {t("adminCta")} <ArrowRight size={19} />
            </Link>
            <Link className="home-action border border-neutral-300 hover:bg-white" href={`/${locale}/table/DEMO-T1`}>
              <Smartphone size={18} />{t("tableCta")}
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="still-life">
          <div className="receipt">
            <ConciergeBell className="mx-auto size-[2em]" />
            <strong className="block text-center text-[1.5em] tracking-tight">PayMasa</strong>
            <p className="text-center">{t("table")}</p>
            <div className="my-[1em] space-y-[.6em] border-y border-dashed border-neutral-400 py-[1em]">
              {[["Latte", "120"], [t("pastry"), "95"], [t("water"), "30"]].map(([name, price]) => (
                <p className="flex justify-between" key={name}><span>1 × {name}</span>₺{price}</p>
              ))}
            </div>
            <p className="flex justify-between text-[1.2em] font-bold"><span>{t("total")}</span>₺245</p>
            <div className="barcode"/>
          </div>
        </div>
      </section>
      <section className="grid gap-7 border-t border-neutral-200 py-9 md:grid-cols-3">
        {features.map((Icon, index) => (
          <div key={index} className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#e2ede3] text-[#21664f]"><Icon /></span>
            <div>
              <h2 className="font-bold">{t(`features.${index}.title`)}</h2>
              <p className="mt-1 max-w-64 text-sm leading-6 text-neutral-600">{t(`features.${index}.body`)}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
