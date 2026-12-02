import { s } from "../_room/classes";
import type { IaText } from "./i18n/types";

/** Mois pour atteindre 100 millions d'utilisateurs (Similarweb, via TIME) : montré dans la vitrine ChatGPT. */
export function ChatgptBars({ t }: { t: IaText["chatgptBars"] }) {
  const rows = [
    { label: t.chatgpt, months: 2, tone: "bg-gold" },
    { label: t.tiktok, months: 9, tone: "bg-ice/70" },
    { label: t.instagram, months: 30, tone: "bg-ice/40" },
  ];
  return (
    <figure className="grid gap-2.5">
      <figcaption className="type-small text-ivory-dim">{t.title}</figcaption>
      {rows.map((r) => (
        <div key={r.label} className="grid gap-1">
          <span className="type-small text-ivory">{r.label}</span>
          <span className="block h-2 rounded-full bg-ivory/10">
            <span className={`${s.bar} block h-full rounded-full ${r.tone}`} style={{ width: `${(r.months / 30) * 100}%` }} />
          </span>
        </div>
      ))}
    </figure>
  );
}
