import { D1Footer } from "@/components/d1/d1-footer";
import { D1Header } from "@/components/d1/d1-header";
import { D1Hero } from "@/components/d1/d1-hero";
import { D1Closing, D1Exhibitions, D1Halls, D1Metrics } from "@/components/d1/d1-sections";
import "@/components/d1/d1.css";
import { Intro } from "@/components/intro";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

/**
 * Homepage in DESIGN1 (DESIGN1.md): a preview of the dark-gallery design,
 * scoped to this page (`.d1`). The previous homepage (Hero, HallsSection,
 * SiteHeader) is untouched in src/components.
 */
export default async function HomePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <div className="d1 relative flex-1">
      <Intro t={dict.intro} />
      <D1Header locale={locale} t={dict.header} />
      <main id="contenu">
        <D1Hero locale={locale} dict={dict} />
        <D1Metrics locale={locale} halls={dict.halls} />
        <D1Halls locale={locale} t={dict.halls} />
        <D1Exhibitions locale={locale} />
        <D1Closing locale={locale} />
      </main>
      <D1Footer locale={locale} />
    </div>
  );
}
