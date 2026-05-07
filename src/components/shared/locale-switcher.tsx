"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function LocaleSwitcher() {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const locale = segments[1] === "en" ? "en" : "tr";
  const nextLocale = locale === "tr" ? "en" : "tr";

  if (segments[1] === "tr" || segments[1] === "en") {
    segments[1] = nextLocale;
  } else {
    segments.splice(1, 0, nextLocale);
  }

  return (
    <Link
      className="rounded-md border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
      href={segments.join("/") || `/${nextLocale}`}
    >
      {nextLocale.toUpperCase()}
    </Link>
  );
}
