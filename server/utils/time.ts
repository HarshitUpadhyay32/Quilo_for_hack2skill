export function nowMs(): number {
  return Date.now();
}

export function elapsedMs(startMs: number): number {
  return Math.max(0, Date.now() - startMs);
}
