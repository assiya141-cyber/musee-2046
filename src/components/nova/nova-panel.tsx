"use client";

import Link from "next/link";
import type { KeyboardEvent, ReactNode, RefObject } from "react";

import { ArrowIcon } from "@/components/icons";
import type { HallId } from "@/i18n/types";

import type { NovaTexts } from "./i18n/types";
import type { NovaHall, NovaPlace } from "./types";

/**
 * What NOVA is presenting. Not a chat: one scene at a time, the way a guide
 * speaks, with a few choices to go on. Each choice replaces the scene.
 */
export type NovaScreen =
  | { kind: "home"; first: boolean }
  | { kind: "explore" }
  /** Inside a hall: the six halls, as a list. */
  | { kind: "choose" }
  /** In the main hall: one hall at a time, its display lit (‹ › to browse). */
  | { kind: "hall"; id: HallId }
  /** The hall the visitor is standing in (`chosen`: they came through NOVA). */
  | { kind: "here"; chosen: boolean }
  /** Inside a hall: its exhibitions. */
  | { kind: "discover" }
  | { kind: "tour"; step: number }
  | { kind: "tourEnd" };

/** What the panel asks of NOVA (nova-robot.tsx does it). */
export type NovaActions = {
  go: (screen: NovaScreen) => void;
  /** Starts or moves the guided tour (null: ends it, without changing the scene). */
  setTour: (step: number | null) => void;
  /** Walks into a hall from the main hall, as its display does. */
  enter: (href: string) => void;
  /** The visitor follows one of her links to another page: she will present it. */
  follow: () => void;
  minimise: () => void;
};

type Props = {
  t: NovaTexts;
  place: NovaPlace;
  halls: NovaHall[];
  rotundaHref: string;
  screen: NovaScreen;
  actions: NovaActions;
  message: RefObject<HTMLDivElement | null>;
  heading: RefObject<HTMLHeadingElement | null>;
  /** The voice control, in the panel's top line. */
  voice: ReactNode;
  /** Shown under the choices when no voice can read this language here. */
  note?: ReactNode;
};

/**
 * NOVA's panel: kept low, so that in the main hall it fits on the floor
 * below the displays. Her name and the scene's context share one line with
 * her two controls (voice, minimise); then what she says (it scrolls if
 * long); then her choices, always in view.
 */
export function NovaPanel({ t, place, halls, rotundaHref, screen, actions, message, heading, voice, note }: Props) {
  const scene = describe({ t, place, halls, rotundaHref, screen, actions });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      actions.minimise();
    }
  };

  return (
    <section id="nova-panel" aria-labelledby="nova-title" className="nova-panel glass-panel" onKeyDown={onKeyDown}>
      <div className="nova-panel-head">
        <p className="nova-name type-eyebrow">
          <span className="font-latin" translate="no">
            NOVA
          </span>
          <span aria-hidden>·</span>
          <span className="text-ivory-dim">{scene.context ?? t.role}</span>
        </p>
        {voice}
        <button type="button" className="nova-icon-button" aria-label={t.minimise} title={t.minimise} onClick={actions.minimise}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-[1.1em]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M6 12h12" />
          </svg>
        </button>
      </div>

      {/* Everything in here is what she reads aloud. */}
      <div className="nova-panel-body">
        <div ref={message}>
          {scene.progress !== undefined && (
            <div aria-hidden className="nova-progress">
              {halls.map((hall, k) => (
                <span key={hall.id} data-done={k <= scene.progress! ? "" : undefined} />
              ))}
            </div>
          )}
          <h2 ref={heading} id="nova-title" tabIndex={-1} className="type-card-title text-gold-light outline-none">
            {scene.title}
          </h2>
          <div className="type-small mt-1.5 grid gap-1.5 text-ivory">{scene.body}</div>
        </div>
      </div>

      <div className="nova-choices">{scene.choices}</div>
      {note && <div className="nova-panel-note">{note}</div>}
    </section>
  );
}

/** One scene: its context line, its words and its choices. */
function describe({ t, place, halls, rotundaHref, screen, actions }: Omit<Props, "message" | "heading" | "voice" | "note">) {
  const inHall = place.kind === "hall" ? place : null;
  const here = inHall ? halls.find((h) => h.id === inHall.id) : undefined;
  const indexOf = (id: HallId) => halls.findIndex((h) => h.id === id);
  const home: NovaScreen = inHall ? { kind: "here", chosen: false } : { kind: "home", first: false };
  const last = halls.length - 1;

  let context: string | undefined;
  let progress: number | undefined;
  let title: string;
  let body: ReactNode;
  let choices: ReactNode;

  switch (screen.kind) {
    case "home": {
      const words = screen.first ? t.welcome : t.again;
      title = words.title;
      body = (
        <>
          {screen.first && t.welcome.lines.map((line) => <p key={line}>{line}</p>)}
          <p className="text-gold-light">{words.question}</p>
        </>
      );
      choices = (
        <>
          <Choice onClick={() => actions.go({ kind: "explore" })}>{t.actions.explore}</Choice>
          <Choice onClick={() => actions.setTour(0)}>{t.actions.tour}</Choice>
          <Choice onClick={() => actions.go({ kind: "hall", id: halls[0].id })}>{t.actions.choose}</Choice>
        </>
      );
      break;
    }

    case "explore":
      title = t.explore.title;
      body = t.explore.lines.map((line) => <p key={line}>{line}</p>);
      choices = (
        <>
          <Choice onClick={() => actions.setTour(0)}>{t.actions.tour}</Choice>
          <Choice onClick={() => actions.go({ kind: "hall", id: halls[0].id })}>{t.actions.choose}</Choice>
          <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>
        </>
      );
      break;

    case "choose":
      title = t.choose.title;
      body = (
        <>
          <p>{t.choose.text}</p>
          <ul aria-label={t.choose.listLabel} className="nova-list">
            {halls.map((hall, k) => {
              const number = <span className="nova-list-number font-latin">{String(k + 1).padStart(2, "0")}</span>;
              return (
                <li key={hall.id}>
                  {hall.id === here?.id ? (
                    <span className="nova-list-item" aria-current="page">
                      {number}
                      <span>
                        {hall.title}
                        <span className="block text-ice">{t.choose.here}</span>
                      </span>
                    </span>
                  ) : (
                    <Link href={hall.href} className="nova-list-item" onClick={actions.follow}>
                      {number}
                      <span>{hall.title}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      );
      choices = <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>;
      break;

    case "hall": {
      const k = Math.max(0, indexOf(screen.id));
      const hall = halls[k];
      context = t.hallNumber(k + 1);
      title = hall.title;
      body = <p>{hall.description}</p>;
      choices = (
        <>
          <Step direction="previous" label={t.actions.previous} onClick={() => actions.go({ kind: "hall", id: halls[k === 0 ? last : k - 1].id })} />
          <Step direction="next" label={t.actions.next} onClick={() => actions.go({ kind: "hall", id: halls[k === last ? 0 : k + 1].id })} />
          <EnterChoice href={hall.href} label={t.actions.enter} actions={actions} />
          <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>
        </>
      );
      break;
    }

    case "here": {
      const hall = here!;
      context = `${t.inside.eyebrow} · ${t.hallNumber(indexOf(hall.id) + 1)}`;
      title = hall.title;
      body = (
        <>
          <p className="text-gold-light">{screen.chosen ? `${t.present.lead} ${t.inside.lead}` : t.inside.lead}</p>
          <p>{hall.description}</p>
        </>
      );
      choices = (
        <>
          <Choice onClick={() => actions.go({ kind: "discover" })}>{t.actions.discover}</Choice>
          <Choice onClick={() => actions.setTour(indexOf(hall.id))}>{t.actions.tour}</Choice>
          <Choice onClick={() => actions.go({ kind: "choose" })}>{t.actions.otherHall}</Choice>
        </>
      );
      break;
    }

    case "discover": {
      const hall = here!;
      const exhibits = inHall?.exhibits ?? [];
      context = t.hallNumber(indexOf(hall.id) + 1);
      title = t.discover.title;
      body =
        inHall?.text === "ready" && exhibits.length > 0 ? (
          <>
            <p>{t.discover.exhibits(exhibits.length)}</p>
            <ul aria-label={t.discover.listLabel} className="nova-list">
              {exhibits.map((ex) => (
                <li key={ex.id}>
                  <a href={`#${ex.id}`} className="nova-list-item">
                    <span className="nova-list-number font-latin">{ex.number}</span>
                    <span>{ex.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p>{inHall?.text === "translating" ? t.discover.translating : t.discover.preparing}</p>
            <Highlights items={hall.highlights} />
          </>
        );
      choices = (
        <>
          <a href="#texte" className="nova-choice">
            {t.actions.readText}
          </a>
          <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>
        </>
      );
      break;
    }

    case "tour": {
      const step = Math.min(screen.step, last);
      const hall = halls[step];
      const standingHere = hall.id === here?.id;
      context = `${t.tour.eyebrow} · ${t.tour.step(step + 1, halls.length)}`;
      progress = step;
      title = hall.title;
      body = <p>{hall.description}</p>;
      // In the main hall the tour moves from display to display; inside a hall, from room to room.
      const move = (k: number, direction: "previous" | "next", label: string) =>
        inHall ? (
          <Link href={halls[k].href} className="nova-choice nova-choice-icon" aria-label={label} title={label} onClick={actions.follow}>
            <StepArrow direction={direction} />
          </Link>
        ) : (
          <Step direction={direction} label={label} onClick={() => actions.setTour(k)} />
        );
      choices = (
        <>
          {step > 0 && move(step - 1, "previous", t.actions.previous)}
          {step < last ? (
            move(step + 1, "next", t.actions.next)
          ) : (
            <Choice
              onClick={() => {
                actions.setTour(null);
                actions.go({ kind: "tourEnd" });
              }}
            >
              {t.actions.finish}
            </Choice>
          )}
          {standingHere ? (
            <Choice onClick={() => actions.go({ kind: "discover" })}>{t.actions.discover}</Choice>
          ) : (
            <EnterChoice href={hall.href} label={t.actions.enter} actions={actions} />
          )}
          <Choice
            onClick={() => {
              actions.setTour(null);
              actions.go(home);
            }}
          >
            {t.actions.quitTour}
          </Choice>
        </>
      );
      break;
    }

    case "tourEnd":
      context = t.tour.eyebrow;
      progress = last;
      title = t.tour.end.title;
      body = t.tour.end.lines.map((line) => <p key={line}>{line}</p>);
      choices = inHall ? (
        <>
          <Link href={rotundaHref} className="nova-choice">
            {t.actions.toRotunda}
          </Link>
          <Choice onClick={() => actions.go({ kind: "choose" })}>{t.actions.otherHall}</Choice>
        </>
      ) : (
        <>
          <Choice onClick={() => actions.go({ kind: "hall", id: halls[0].id })}>{t.actions.choose}</Choice>
          <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>
        </>
      );
      break;
  }

  return { context, progress, title, body, choices };
}

function Choice({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="nova-choice" onClick={onClick}>
      {children}
    </button>
  );
}

/** ‹ or ›: to the previous or the next hall (named for assistive tech, and on hover). */
function Step({ direction, label, onClick }: { direction: "previous" | "next"; label: string; onClick: () => void }) {
  return (
    <button type="button" className="nova-choice nova-choice-icon" aria-label={label} title={label} onClick={onClick}>
      <StepArrow direction={direction} />
    </button>
  );
}

function StepArrow({ direction }: { direction: "previous" | "next" }) {
  return <ArrowIcon className={direction === "next" ? "size-[1.05em] rtl:-scale-x-100" : "size-[1.05em] -scale-x-100 rtl:scale-x-100"} />;
}

/** The main choice: into the hall, through its display (a real link, so it also works as one). */
function EnterChoice({ href, label, actions }: { href: string; label: string; actions: NovaActions }) {
  return (
    <a
      href={href}
      className="nova-choice nova-choice-main"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        actions.enter(href);
      }}
    >
      {label}
      <ArrowIcon className="size-[1.05em] rtl:-scale-x-100" />
    </a>
  );
}

function Highlights({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rotate-45 bg-gold" />
          {item}
        </li>
      ))}
    </ul>
  );
}
