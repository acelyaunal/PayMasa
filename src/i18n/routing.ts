export const routing = {
  locales: ["tr", "en"],
  defaultLocale: "tr",
} as const;

export type Locale = (typeof routing.locales)[number];
