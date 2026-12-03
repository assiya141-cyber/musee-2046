import { HallsSection } from "@/components/halls-section";
import { Hero } from "@/components/hero";
import { Intro } from "@/components/intro";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds } from "@/i18n/types";

export default async function HomePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <div className="relative flex-1">
      <Intro t={dict.intro} />
      <SiteHeader
        locale={locale}
        t={dict.header}
        hallLinks={hallIds.map((id) => ({ href: `#hall-${id}`, label: dict.halls.items[id].title }))}
      />
      <main id="contenu">
        <Hero locale={locale} dict={dict} />
        <HallsSection t={dict.halls} />
      </main>
    </div>
  );
}
