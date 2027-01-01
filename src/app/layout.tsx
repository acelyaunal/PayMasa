import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PayMasa",
  description: "QR ve NFC destekli restoran hesap yönetimi SaaS altyapısı.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-neutral-50 text-neutral-950 antialiased">
        {children}
      </body>
    </html>
  );
}
