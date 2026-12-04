import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from "next/font/google";

import { AmbientSound } from "@/components/ambient/ambient-sound";
import { ambientTexts } from "@/components/ambient/i18n";
import { EntryVeil } from "@/components/hall-entry/entry-veil";
import { JourneyProvider } from "@/components/journey/journey-provider";
import { novaTexts } from "@/components/nova/i18n";
import { directionOf, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { siteName } from "@/i18n/site-name";
import "../globals.css";

/**
 * Three faces (globals.css, "Fonts"):
 * - Space Grotesk for headings and the logo: geometric, a little technical,
 *   the voice of a museum of the future;
 * - Inter for every paragraph, button and label: very readable on small screens;
 * - IBM Plex Sans Arabic for Arabic, headings and text alike.
 */
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
});

/** Not preloaded: the browser only downloads it when Arabic glyphs are drawn (unicode-range), so FR and EN never fetch it. */
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: dict.meta.title, template: `%s · ${siteName[locale]}` },
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/fr" },
    },
    openGraph: { locale, siteName: siteName[locale], title: dict.meta.title, description: dict.meta.description },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a1a1d",
  colorScheme: "dark",
};

/**
 * Runs before the first paint (so nothing flashes): the visitor's text size
 * (A+), and whether the homepage intro should play (first visit, motion
 * allowed). Both only ever add attributes to <html>; without JavaScript,
 * nothing changes.
 */
const bootScript = `(function(){try{var d=document.documentElement,s=localStorage.getItem("musee2046:texte"),p=location.pathname.split("/").filter(Boolean);if(s==="115"||s==="130")d.dataset.textSize=s;if(p.length===1&&["fr","ar","en"].indexOf(p[0])>=0&&!localStorage.getItem("musee2046:intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.intro=""}catch(e){}})()`;

/** Root layout: one per locale, so `lang` and `dir` are correct in the very first byte of HTML. */
export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <html
      lang={locale}
      dir={directionOf(locale)}
      // In-page anchors scroll smoothly (globals.css), but a link from another
      // page (a hall card → /fr#hall-ai) jumps straight to its section.
      data-scroll-behavior="smooth"
      // The boot script below may add data-text-size / data-intro before hydration.
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexArabic.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-night text-ivory">
        <a
          href="#contenu"
          className="sr-only z-[60] type-ui rounded-full bg-gold px-5 py-3 text-abyss focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
        >
          {dict.skipLink}
        </a>
        <JourneyProvider t={dict.journey}>{children}</JourneyProvider>
        {/* Entering a hall from the rotunda: NOVA's line, and a short fade to black kept on screen while the page changes. */}
        <EntryVeil nova={novaTexts[locale].threshold} rtl={directionOf(locale) === "rtl"} />
        <AmbientSound t={ambientTexts[locale]} />
      </body>
    </html>
  );
}
