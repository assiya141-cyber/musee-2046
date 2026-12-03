"use client";

import { Component, useSyncExternalStore, type ReactNode } from "react";

/**
 * Petites briques communes aux sections 3D de nos pages (cabinet, tunnel du temps).
 * Aucune trace de three.js ici : ce fichier part avec la page, la scène arrive après.
 */

/** Si WebGL manque ou si la scène plante : la scène disparaît, le reste de la page demeure. */
export class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const noSubscription = () => () => {};
function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Mouvement réduit demandé ? (vrai sur le serveur : rien ne bouge avant d'en être sûr). */
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedQuery).matches, () => true);
}

/** Faux sur le serveur et pendant l'hydratation : une toile WebGL ne naît que dans le navigateur. */
export function useOnClient() {
  return useSyncExternalStore(noSubscription, () => true, () => false);
}
