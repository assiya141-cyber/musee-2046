import Link from "next/link";

import { getDictionary, getLocale } from "@/i18n/get-dictionary";

/** Localised 404 for any unknown path under /fr, /ar or /en. */
export default async function NotFound() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <main id="contenu" className="wrap flex flex-1 flex-col justify-center gap-6 py-24">
      <p className="type-hero font-latin text-steel" aria-hidden>
        404
      </p>
      <h1 className="type-section text-porcelain">{dict.notFound.title}</h1>
      <p className="type-lead text-steel">{dict.notFound.text}</p>
      <Link href={`/${locale}`} className="btn-gold mt-4 w-fit">
        {dict.notFound.back}
      </Link>
    </main>
  );
}
