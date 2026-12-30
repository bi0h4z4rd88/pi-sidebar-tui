// Env-gated debug logging. The sidebar swallows many errors on purpose
// (resilience: a panel must never crash the host TUI), which makes field
// debugging hard. Set PI_SIDEBAR_DEBUG=1 to surface those swallowed errors
// on stderr without changing any behavior. Off by default so tests and
// normal runs stay silent.
export function debugEnabled(): boolean {
  return process.env["PI_SIDEBAR_DEBUG"] === "1" || process.env["PI_SIDEBAR_DEBUG"] === "true";
}

/** Log a swallowed error when PI_SIDEBAR_DEBUG is set. No-op otherwise. */
export function dbg(where: string, err: unknown): void {
  if (!debugEnabled()) return;
  const msg = err instanceof Error ? err.stack ?? err.message : String(err);
  process.stderr.write(`[pi-sidebar:${where}] ${msg}\n`);
}
