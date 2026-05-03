import Link from "next/link";

import type { Locale } from "@/i18n/routing";

type LocaleSwitcherProps = {
  locale: Locale;
};

export function LocaleSwitcher({ locale }: LocaleSwitcherProps) {
  const nextLocale = locale === "tr" ? "en" : "tr";

  return (
    <Link
      className="rounded-md border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
      href={`/${nextLocale}`}
    >
      {nextLocale.toUpperCase()}
    </Link>
  );
}
