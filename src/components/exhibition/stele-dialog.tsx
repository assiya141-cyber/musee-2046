"use client";

/**
 * A stele's panel: a modal <dialog> (focus held inside, Escape closes it,
 * focus goes back to the stele). A click on the dimmed room around it
 * closes it too. Opened by its stele (room-visit.tsx).
 */
export function SteleDialog({
  id,
  labelledBy,
  lang,
  children,
}: {
  id: string;
  labelledBy: string;
  lang?: string;
  children: React.ReactNode;
}) {
  return (
    <dialog
      id={id}
      aria-labelledby={labelledBy}
      lang={lang}
      dir={lang ? "ltr" : undefined}
      className="stele-dialog"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {children}
    </dialog>
  );
}
