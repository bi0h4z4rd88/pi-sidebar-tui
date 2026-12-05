import { test } from "node:test";
import assert from "node:assert/strict";
import { createWarner, guardRegistration, piVersion, VERIFIED_PI_LINES, versionNotice } from "../pi-guard.ts";

test("versionNotice: a tested release line runs silently, patch releases included", () => {
  for (const version of ["1.2.0", "1.5.3", "1.6.1", "1.7.0", "1.8.0", "1.8.4"]) {
    assert.equal(versionNotice(version), null, version);
  }
});

test("versionNotice: an untested release line warns, naming the pi and the tested lines", () => {
  const notice = versionNotice("1.9.0");
  assert.ok(notice);
  assert.match(notice, /pi 1\.9\.0/);
  for (const line of VERIFIED_PI_LINES) assert.ok(notice.includes(line), `names ${line}`);
});

test("versionNotice: an unreadable version warns too", () => {
  assert.ok(versionNotice("unknown"));
  assert.ok(versionNotice(""));
});

test("piVersion: the running pi's version, never empty", () => {
  assert.match(piVersion(), /^(\d+\.\d+\.\d+|unknown)/);
});

test("createWarner: holds warnings until attached, then says each key once", () => {
  const warner = createWarner();
  warner.warn("a", "early");
  warner.warn("a", "early again");
  const said: string[] = [];
  warner.attach((message) => said.push(message));
  warner.warn("b", "later");
  warner.warn("b", "later again");
  assert.deepEqual(said, ["early", "later"]);
});

test("createWarner: a notify that throws costs the warning, never the caller", () => {
  const warner = createWarner();
  warner.attach(() => {
    throw new Error("notify is broken");
  });
  assert.doesNotThrow(() => warner.warn("k", "message"));
});

test("createWarner: a later session's notify takes over", () => {
  const warner = createWarner();
  const first: string[] = [];
  const second: string[] = [];
  warner.attach((message) => first.push(message));
  warner.attach((message) => second.push(message));
  warner.warn("k", "message");
  assert.deepEqual(first, []);
  assert.deepEqual(second, ["message"]);
});

const collect = () => {
  const said: string[] = [];
  const warner = createWarner();
  warner.attach((message) => said.push(message));
  return { said, warner };
};

test("guardRegistration: registers through pi and says nothing when pi accepts", () => {
  const { said, warner } = collect();
  const calls: unknown[][] = [];
  const pi = { registerCommand: (...args: unknown[]) => calls.push(args) };
  const options = { description: "d", handler: async () => {} };
  guardRegistration(pi, warner).registerCommand("sidebar-tui", options);
  assert.deepEqual(calls, [["sidebar-tui", options]]);
  assert.deepEqual(said, []);
});

test("guardRegistration: a registrar pi no longer has warns once, not once per control", () => {
  const { said, warner } = collect();
  const guarded = guardRegistration({} as { registerShortcut?: (key: string, options: unknown) => void }, warner);
  assert.doesNotThrow(() => {
    guarded.registerShortcut!("alt+pageup", {});
    guarded.registerShortcut!("alt+pagedown", {});
  });
  assert.equal(said.length, 1);
  assert.match(said[0], /registerShortcut/);
});

test("guardRegistration: a control pi rejects is skipped with a warning naming it, and the next one still registers", () => {
  const { said, warner } = collect();
  const registered: string[] = [];
  const pi = {
    registerShortcut: (key: string, _options: unknown) => {
      if (key === "ctrl+shift+t") throw new Error("reserved by pi");
      registered.push(key);
    },
  };
  const guarded = guardRegistration(pi, warner);
  guarded.registerShortcut("ctrl+shift+t", {});
  guarded.registerShortcut("alt+pageup", {});
  assert.deepEqual(registered, ["alt+pageup"]);
  assert.equal(said.length, 1);
  assert.match(said[0], /ctrl\+shift\+t/);
  assert.match(said[0], /reserved by pi/);
});

test("guardRegistration: everything else reads through to pi", () => {
  const { warner } = collect();
  const events = { on: () => {} };
  const pi = { events, on: (name: string) => name, registerCommand: () => {} };
  const guarded = guardRegistration(pi, warner);
  assert.equal(guarded.events, events);
  assert.equal(guarded.on("session_start"), "session_start");
});

test("guardRegistration: a class-based pi with private state still works through the wrapper", () => {
  const { said, warner } = collect();
  class Api {
    #handlers: string[] = [];
    on(name: string) { this.#handlers.push(name); return this.#handlers.length; }
    registerCommand(_key: string, _options: unknown) { this.#handlers.push("cmd"); }
  }
  const guarded = guardRegistration(new Api(), warner);
  assert.equal(guarded.on("session_start"), 1);
  guarded.registerCommand("sidebar-tui", {});
  assert.equal(guarded.on("agent_end"), 3);
  assert.deepEqual(said, []);
});
