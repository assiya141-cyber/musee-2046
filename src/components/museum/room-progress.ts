/**
 * How far the hall's 3D canvas is from its first complete picture, for the
 * loading screen (reference/DESIGN.md §9). Plain module state, shared by
 * the 3D root (room-runtime, the scene) and the page (RoomLoader), which
 * live in two different React trees.
 *
 * Ready means: every texture of the scene has loaded, the shaders have
 * compiled, and a frame has been drawn with all of it. Never an empty hall.
 */

type State = {
  texturesTotal: number;
  texturesLoaded: number;
  compiled: boolean;
  drawn: boolean;
};

const state: State = { texturesTotal: 0, texturesLoaded: 0, compiled: false, drawn: false };
let snapshot = { progress: 0, ready: false };
const listeners = new Set<() => void>();

function emit() {
  const textures = state.texturesTotal ? state.texturesLoaded / state.texturesTotal : 0;
  const progress = Math.min(1, textures * 0.7 + (state.compiled ? 0.2 : 0) + (state.drawn ? 0.1 : 0));
  const ready = state.drawn;
  if (progress === snapshot.progress && ready === snapshot.ready) return;
  snapshot = { progress, ready };
  for (const listener of listeners) listener();
}

/** A texture of the scene starts loading. Returns its "loaded" callback (call it on error too). */
export function trackTexture() {
  state.texturesTotal++;
  emit();
  let done = false;
  return () => {
    if (done) return;
    done = true;
    state.texturesLoaded++;
    emit();
  };
}

export function markCompiled() {
  state.compiled = true;
  emit();
}

/** Every rendered frame reports here; the first one with everything loaded makes the hall ready. */
export function markFrame() {
  if (state.drawn || !state.compiled || state.texturesLoaded < state.texturesTotal) return;
  state.drawn = true;
  emit();
}

export function subscribeRoomProgress(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function roomProgress() {
  return snapshot;
}

const serverSnapshot = { progress: 0, ready: false };
export function roomProgressOnServer() {
  return serverSnapshot;
}
