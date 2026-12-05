/**
 * Keeps a pi API change from taking the whole sidebar down. Each command and shortcut is registered on its own,
 * so a pi that dropped a registrar or rejects one control loses that control and says so, instead of throwing
 * while the package loads (which unloads every panel). A pi release line this package was not tested on is
 * announced once.
 *
 * pi is imported as a namespace and `VERSION` read defensively: a named import of an export a future pi drops
 * would fail at link time, before any of this could warn.
 */
import * as piPackage from "@earendil-works/pi-coding-agent";

/** `major.minor` lines this package was tested on. Patch releases on these lines run silently. */
export const VERIFIED_PI_LINES: readonly string[] = ["1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8"];

const PACKAGE = "pi-sidebar-tui";

export type Notify = (message: string, level?: "info" | "warning" | "error") => void;

export function piVersion(): string {
  const version = (piPackage as { VERSION?: unknown }).VERSION;
  return typeof version === "string" && version.length > 0 ? version : "unknown";
}

/** The warning for a pi on an untested release line, or `null`. An unreadable version warns too. */
export function versionNotice(version: string, lines: readonly string[] = VERIFIED_PI_LINES): string | null {
  const line = /^(\d+)\.(\d+)\./.exec(version)?.slice(1, 3).join(".");
  if (line !== undefined && lines.includes(line)) return null;
  return `${PACKAGE}: not tested on pi ${version || "unknown"} (tested: ${lines.join(", ")}). It keeps running; a control pi no longer accepts is skipped with a warning.`;
}

export interface Warner {
  /** Says `message` once per `key`; held until a notify is attached. */
  warn(key: string, message: string): void;
  /** Routes warnings to a session's notify (the latest one wins) and flushes any held ones. */
  attach(notify: Notify): void;
}

export function createWarner(): Warner {
  const said = new Set<string>();
  const held: string[] = [];
  let notify: Notify | undefined;
  const say = (message: string) => {
    try {
      notify?.(message, "warning");
    } catch {
      // A broken notify costs the warning, never the caller.
    }
  };
  return {
    warn(key, message) {
      if (said.has(key)) return;
      said.add(key);
      if (notify) say(message);
      else held.push(message);
    },
    attach(next) {
      notify = next;
      for (const message of held.splice(0)) say(message);
    },
  };
}

type Registrar = "registerCommand" | "registerShortcut";

/**
 * `pi` with `registerCommand` and `registerShortcut` that warn and skip the one control instead of throwing.
 * Everything else reads through to `pi`, with methods bound to it, so the wrapper works whether pi's API is a
 * plain object of closures (it is today) or a class.
 */
export function guardRegistration<T extends object>(pi: T, warner: Warner): T {
  const guarded = (name: Registrar) => (key: string, options: unknown) => {
    const fn = Reflect.get(pi, name);
    if (typeof fn !== "function") {
      warner.warn(name, `${PACKAGE}: this pi has no \`pi.${name}\`, so those controls are off; the sidebar itself still works.`);
      return;
    }
    try {
      fn.call(pi, key, options);
    } catch (error) {
      const what = name === "registerCommand" ? `/${key}` : `the ${key} shortcut`;
      const reason = error instanceof Error ? error.message : String(error);
      warner.warn(`${name}:${key}`, `${PACKAGE}: pi rejected ${what} (${reason}); it is off, the rest of the sidebar still works.`);
    }
  };
  const wrappers = { registerCommand: guarded("registerCommand"), registerShortcut: guarded("registerShortcut") };
  return new Proxy(pi, {
    get(target, key) {
      if (key === "registerCommand" || key === "registerShortcut") return wrappers[key];
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}
