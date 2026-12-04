"use client";

import Link from "next/link";
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject } from "react";

import { ArrowIcon } from "@/components/icons";
import { MEMORY_TOTAL } from "@/components/memories/memory-store";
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
  /** Inside a hall: its exhibitions (a room) or its pieces (a gallery). */
  | { kind: "discover" }
  /** The memories of the future restored so far (the team's counter, read only). */
  | { kind: "memories" };

/** What the panel asks of NOVA (nova-robot.tsx does it). */
export type NovaActions = {
  go: (screen: NovaScreen) => void;
  /** Walks into a hall from the main hall, as its display does. */
  enter: (href: string) => void;
  /** In a gallery: walks to a piece and opens its card, through the gallery's own button for it. */
  openPiece: (index: number) => void;
  /** The visitor follows one of her links to another page: she will present it. */
  follow: () => void;
  close: () => void;
};

type Props = {
  t: NovaTexts;
  locale: string;
  place: NovaPlace;
  halls: NovaHall[];
  /** The memories restored so far (ids, from the team's store). */
  restored: readonly string[];
  screen: NovaScreen;
  actions: NovaActions;
  message: RefObject<HTMLDivElement | null>;
  heading: RefObject<HTMLHeadingElement | null>;
  /** The voice control, in the panel's top line. */
  voice: ReactNode;
  /** Shown under the choices when no voice can read this language here. */
  note?: ReactNode;
  style?: CSSProperties;
  /** Over the page (no free room): the visitor opened it, it says so to the CSS. */
  over?: boolean;
};

/**
 * NOVA's panel: Halo glass on a dark veil (DESIGN1 §5), where nova-robot.tsx
 * found room for it. Her name and the scene's context share one line with
 * her two controls (voice, close); then what she says (it scrolls if long);
 * then her choices, always in view: the main one in blue, the others as
 * porcelain outlines.
 */
export function NovaPanel(props: Props) {
  const { t, actions, message, heading, voice, note, style, over } = props;
  const scene = describe(props);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      actions.close();
    }
  };

  return (
    <section
      id="nova-panel"
      aria-labelledby="nova-title"
      className="nova-panel"
      data-over={over ? "" : undefined}
      style={style}
      onKeyDown={onKeyDown}
    >
      <div className="nova-panel-head">
        <p className="nova-name">
          <span className="nova-name-mark" translate="no">
            NOVA
          </span>
          <span aria-hidden>·</span>
          <span>{scene.context ?? t.role}</span>
        </p>
        {voice}
        <button type="button" className="nova-icon-button" aria-label={t.close} title={t.close} onClick={actions.close}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-[1.1em]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M7 7l10 10M17 7L7 17" />
          </svg>
        </button>
      </div>

      {/* Everything in here is what she reads aloud. */}
      <div className="nova-panel-body">
        <div ref={message}>
          <h2 ref={heading} id="nova-title" tabIndex={-1} className="nova-title">
            {scene.title}
          </h2>
          <div className="nova-text">{scene.body}</div>
        </div>
      </div>

      <div className="nova-choices">{scene.choices}</div>
      {note && <div className="nova-panel-note">{note}</div>}
    </section>
  );
}

/** One scene: its context line, its words and its choices. */
function describe({ t, locale, place, halls, restored, screen, actions }: Props) {
  const inHall = place.kind === "hall" ? place : null;
  const here = inHall ? halls.find((h) => h.id === inHall.id) : undefined;
  const indexOf = (id: HallId) => halls.findIndex((h) => h.id === id);
  const home: NovaScreen = inHall ? { kind: "here", chosen: false } : { kind: "home", first: false };
  const last = halls.length - 1;
  const tour = `/${locale}/visite`;
  /** From a room: its gallery of pieces, when it has one (where its memories are restored). */
  const gallery = inHall?.route === "room" && here && here.href !== here.roomHref ? here.href : null;

  const saved = restored.length;
  const savedIn = (hall: NovaHall) => hall.memoryIds.filter((id) => restored.includes(id)).length;
  const memoriesChoice = <Choice onClick={() => actions.go({ kind: "memories" })}>{t.actions.memories}</Choice>;
  const tourChoice = (main: boolean) => (
    <LinkChoice href={tour} main={main} onClick={actions.follow}>
      {t.actions.tour}
    </LinkChoice>
  );

  let context: string | undefined;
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
          {saved > 0 && <p className="nova-steel">{t.memories.count(saved, MEMORY_TOTAL)}</p>}
          <p>{words.question}</p>
        </>
      );
      choices = (
        <>
          {tourChoice(true)}
          <Choice onClick={() => actions.go({ kind: "explore" })}>{t.actions.explore}</Choice>
          <Choice onClick={() => actions.go({ kind: "hall", id: halls[0].id })}>{t.actions.choose}</Choice>
          {memoriesChoice}
        </>
      );
      break;
    }

    case "explore":
      title = t.explore.title;
      body = t.explore.lines.map((line) => <p key={line}>{line}</p>);
      choices = (
        <>
          <Choice main onClick={() => actions.go({ kind: "hall", id: halls[0].id })}>
            {t.actions.choose}
          </Choice>
          {tourChoice(false)}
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
              const number = <span className="nova-list-number">{String(k + 1).padStart(2, "0")}</span>;
              return (
                <li key={hall.id}>
                  {hall.id === here?.id ? (
                    <span className="nova-list-item" aria-current="page">
                      {number}
                      <span>
                        {hall.title}
                        <span className="nova-steel block">{t.choose.here}</span>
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
          <EnterChoice href={hall.roomHref} label={t.actions.enter} actions={actions} />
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
          <p>{screen.chosen ? `${t.present.lead} ${t.inside.lead}` : t.inside.lead}</p>
          <p>{hall.description}</p>
          {hall.memoryIds.length > 0 && <p className="nova-steel">{t.memories.here(savedIn(hall), hall.memoryIds.length)}</p>}
        </>
      );
      choices = (
        <>
          <Choice main onClick={() => actions.go({ kind: "discover" })}>
            {t.actions.discover}
          </Choice>
          {tourChoice(false)}
          <Choice onClick={() => actions.go({ kind: "choose" })}>{t.actions.otherHall}</Choice>
          {hall.memoryIds.length > 0 && memoriesChoice}
        </>
      );
      break;
    }

    case "discover": {
      const hall = here!;
      const exhibits = inHall?.exhibits ?? [];
      context = t.hallNumber(indexOf(hall.id) + 1);
      title = t.discover.title;
      if (inHall?.route === "corridor" && exhibits.length > 0) {
        body = (
          <>
            <p>{t.discover.pieces(exhibits.length)}</p>
            <ul aria-label={t.discover.piecesLabel} className="nova-list">
              {exhibits.map((piece, k) => (
                <li key={piece.id}>
                  <button type="button" className="nova-list-item" onClick={() => actions.openPiece(k)}>
                    <span className="nova-list-number">{piece.number}</span>
                    <span>
                      {piece.title}
                      {piece.kind && inHall.tags && (
                        <span className="piece-tag nova-list-tag" data-kind={piece.kind}>
                          {inHall.tags[piece.kind]}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        );
        choices = <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>;
        break;
      }
      body =
        inHall?.text === "ready" && exhibits.length > 0 ? (
          <>
            <p>{t.discover.exhibits(exhibits.length)}</p>
            <ul aria-label={t.discover.listLabel} className="nova-list">
              {exhibits.map((ex) => (
                <li key={ex.id}>
                  <a href={ex.href} className="nova-list-item">
                    <span className="nova-list-number">{ex.number}</span>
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
          <a href="#texte" className="nova-choice" data-main="">
            {t.actions.readText}
          </a>
          {gallery && (
            <LinkChoice href={gallery} onClick={actions.follow}>
              {t.actions.pieces}
            </LinkChoice>
          )}
          <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>
        </>
      );
      break;
    }

    case "memories": {
      title = t.memories.title;
      const withMemories = halls.filter((h) => h.memoryIds.length > 0);
      body = (
        <>
          <p>{saved >= MEMORY_TOTAL ? t.memories.done : t.memories.count(saved, MEMORY_TOTAL)}</p>
          <ul className="nova-list" aria-label={t.memories.title}>
            {withMemories.map((hall) => (
              <li key={hall.id} className="nova-list-item" aria-current={hall.id === here?.id ? "page" : undefined}>
                <span className="nova-list-number">
                  {savedIn(hall)}/{hall.memoryIds.length}
                </span>
                <span>{hall.title}</span>
              </li>
            ))}
          </ul>
          {saved < MEMORY_TOTAL && <p className="nova-steel">{gallery ? `${t.memories.where} ${t.memories.how}` : t.memories.how}</p>}
        </>
      );
      choices = (
        <>
          {gallery && (
            <LinkChoice href={gallery} main onClick={actions.follow}>
              {t.actions.pieces}
            </LinkChoice>
          )}
          <Choice onClick={() => actions.go(home)}>{t.actions.back}</Choice>
        </>
      );
      break;
    }
  }

  return { context, title, body, choices };
}

function Choice({ onClick, main, children }: { onClick: () => void; main?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="nova-choice" data-main={main ? "" : undefined} onClick={onClick}>
      {children}
    </button>
  );
}

function LinkChoice({ href, main, onClick, children }: { href: string; main?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Link href={href} className="nova-choice" data-main={main ? "" : undefined} onClick={onClick}>
      {children}
    </Link>
  );
}

/** ‹ or ›: to the previous or the next hall (named for assistive tech, and on hover). */
function Step({ direction, label, onClick }: { direction: "previous" | "next"; label: string; onClick: () => void }) {
  return (
    <button type="button" className="nova-choice nova-choice-icon" aria-label={label} title={label} onClick={onClick}>
      <ArrowIcon className={direction === "next" ? "size-[1.05em] rtl:-scale-x-100" : "size-[1.05em] -scale-x-100 rtl:scale-x-100"} />
    </button>
  );
}

/** The main choice: into the hall, through its display (a real link, so it also works as one). */
function EnterChoice({ href, label, actions }: { href: string; label: string; actions: NovaActions }) {
  return (
    <a
      href={href}
      className="nova-choice"
      data-main=""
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
    <ul className="nova-highlights">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
