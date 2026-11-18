/**
 * Remembers which homepage films have already played.
 * Client-side navigation keeps this module alive, so the clips do not restart.
 * A full reload, including a hard refresh, creates a new JavaScript context and the films play again.
 */
const played = new Set<string>();
const startedAt = new Map<string, number>();

export function hasCinemaPlayed(id: string): boolean {
  return played.has(id);
}

export function markCinemaPlayed(id: string): void {
  played.add(id);
}

export function noteCinemaStarted(id: string): void {
  if (!startedAt.has(id)) startedAt.set(id, performance.now());
}

/**
 * Strict Mode mounts and unmounts immediately. Only a real leave, after the film has started, counts.
 */
export function markCinemaPlayedIfHeld(id: string, minMs = 500): void {
  const started = startedAt.get(id);
  if (started != null && performance.now() - started >= minMs) {
    played.add(id);
  }
}
