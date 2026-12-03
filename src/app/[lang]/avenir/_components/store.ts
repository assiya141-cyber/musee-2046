"use client";

import { useSyncExternalStore } from "react";

import { isSalleId } from "../../salles/data";
import { CAPSULE_MAX, isMissionId, type MemoryId, type MissionId } from "../data";

/**
 * Mémoire de la page de sortie, gardée UNIQUEMENT dans le navigateur du
 * visiteur (localStorage). Rien n'est envoyé à un serveur, aucune donnée
 * personnelle n'est demandée.
 */
export type AvenirState = {
  /** Le souvenir du futur choisi par ce visiteur. */
  vote: MemoryId | null;
  mission: MissionId | null;
  /** La lettre pour 2046 ; `lit` : elle est devenue l'étoile du visiteur. */
  capsule: { text: string; sealedAt: string; lit: boolean } | null;
};

const KEY = "musee2046.avenir";
const EVENT = "musee2046:avenir";
const EMPTY: AvenirState = { vote: null, mission: null, capsule: null };

let cacheRaw: string | null = null;
let cacheState: AvenirState = EMPTY;

/** Relit le stockage en ignorant toute valeur inattendue. */
function parse(raw: string | null): AvenirState {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<AvenirState>;
    const c = v.capsule;
    return {
      vote: typeof v.vote === "string" && isSalleId(v.vote) ? v.vote : null,
      mission: isMissionId(v.mission) ? v.mission : null,
      capsule:
        c && typeof c.text === "string" && typeof c.sealedAt === "string"
          ? { text: c.text.slice(0, CAPSULE_MAX), sealedAt: c.sealedAt, lit: c.lit === true }
          : null,
    };
  } catch {
    return EMPTY;
  }
}

function read(): AvenirState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Stockage indisponible (navigation privée stricte) : la page marche quand même, sans mémoire.
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheState = parse(raw);
  }
  return cacheState;
}

function write(next: AvenirState) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Pas de stockage : on garde l'état en mémoire pour cette visite.
  }
  cacheRaw = raw;
  cacheState = next;
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAvenir(): AvenirState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Vote (le visiteur peut changer d'avis à tout moment). */
export function castVote(id: MemoryId) {
  write({ ...read(), vote: id });
}

export function chooseMission(id: MissionId) {
  write({ ...read(), mission: id });
}

export function sealCapsule(text: string) {
  write({ ...read(), capsule: { text: text.slice(0, CAPSULE_MAX), sealedAt: new Date().toISOString(), lit: false } });
}

/** La lettre scellée devient l'étoile du visiteur. */
export function lightStar() {
  const { capsule } = read();
  if (capsule) write({ ...read(), capsule: { ...capsule, lit: true } });
}

export function eraseCapsule() {
  write({ ...read(), capsule: null });
}
