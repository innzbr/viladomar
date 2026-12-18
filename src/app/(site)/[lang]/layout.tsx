import type { Metadata, Viewport } from "next";
import { Jost, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../../globals.css";
import { getDict, hasLocale, locales, localeTags, type Locale } from "@/lib/i18n";
import { getInventory } from "@/lib/inventory";
import { SITE_URL, alternates } from "@/lib/site";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChatWidget } from "@/components/ChatWidget";
import { BottomNav } from "@/components/BottomNav";

const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#0c5552", width: "device-width", initialScale: 1, viewportFit: "cover" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s · CSQ Vila do Mar` },
    description: t.meta.description,
    alternates: alternates(lang, ""),
    openGraph: { type: "website", siteName: "CSQ Vila do Mar", locale: localeTags[lang], images: ["/img/frente-mar.jpg"] },
    twitter: { card: "summary_large_image" },
    appleWebApp: { capable: true, title: "Vila do Mar", statusBarStyle: "black-translucent" },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as Locale;
  const t = getDict(locale);
  const inv = await getInventory();
  return (
    <html lang={localeTags[locale]} className={`${jost.variable} ${inter.variable}`}>
      <body className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Providers cambio={inv.cambio}>
          <Header lang={locale} t={t} />
          {children}
          <Footer lang={locale} t={t} inv={inv} />
          <BottomNav lang={locale} />
          <ChatWidget lang={locale} t={t.chat} whatsapp={inv.contato.whatsapp} />
        </Providers>
      </body>
    </html>
  );
}
