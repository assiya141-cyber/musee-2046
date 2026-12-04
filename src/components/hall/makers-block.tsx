import Image from "next/image";

import type { SalleText } from "@/app/[lang]/salle/i18n/types";
import { LICENSE_URL } from "@/content/makers";

import type { HallMakers } from "./corridor-layout";

/**
 * Who is behind a piece (content/makers.ts): the kind of people (the
 * subject's words), their portraits and names, how they came to it, and
 * the photographs' credits as their licences ask. Memories of the future
 * have no portrait: their people are imagined, and the block says so.
 *
 * In a piece's card and in /simple. In the hall, the Time Lens also
 * shows the portraits over the piece (makers-art.ts). `links: false`
 * writes the credits as plain text, for a place where they cannot be
 * clicked.
 */
export function MakersBlock({
  makers,
  era,
  t,
  links,
  heading: Heading = "h3",
  headingClass = "",
}: {
  makers: HallMakers;
  /** The piece's tag: the kind is written in orange for a memory of the future. */
  era: "archive" | "futur";
  t: SalleText["makers"];
  links: boolean;
  heading?: "h3" | "h5" | "p";
  headingClass?: string;
}) {
  const people = makers.people;
  return (
    <div className="makers" data-era={era}>
      <Heading className={`type-overline ${headingClass}`}>
        {t.label} · <span className="makers-kind">{t.kinds[makers.kind]}</span>
      </Heading>

      {people.length ? (
        <ul className="makers-people">
          {people.map((p) => (
            <li key={p.name} className="makers-person">
              <Image src={p.portrait.src} alt={t.portrait.replace("{name}", p.name)} width={480} height={480} sizes="56px" className="makers-portrait" />
              <span className="min-w-0">
                <span className="makers-name">{p.name}</span>
                <span className="makers-role">{p.role}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="makers-how">{makers.how}</p>

      {people.length ? (
        <p className="makers-credit">
          {people.map((p, i) => (
            <span key={p.name}>
              {i > 0 ? " · " : null}
              {t.photo.split("{author}")[0]}
              {/* Latin names, licences and links keep their own direction in Arabic. */}
              <bdi>
                {p.portrait.author},{" "}
                {links ? (
                  <>
                    <a href={LICENSE_URL[p.portrait.license]} target="_blank" rel="noopener noreferrer license" className="d1-link">
                      {p.portrait.license}
                    </a>
                    ,{" "}
                    <a href={p.portrait.page} target="_blank" rel="noopener noreferrer" className="d1-link">
                      Wikimedia Commons
                    </a>
                  </>
                ) : (
                  <>{p.portrait.license}, Wikimedia Commons</>
                )}
              </bdi>
            </span>
          ))}
        </p>
      ) : (
        <p className="makers-credit">{t.imagined}</p>
      )}
    </div>
  );
}
