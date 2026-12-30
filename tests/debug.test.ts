import { test } from "node:test";
import assert from "node:assert/strict";
import { debugEnabled, dbg } from "../debug.ts";

test("debugEnabled off by default", () => {
  const saved = process.env["PI_SIDEBAR_DEBUG"];
  delete process.env["PI_SIDEBAR_DEBUG"];
  assert.equal(debugEnabled(), false);
  process.env["PI_SIDEBAR_DEBUG"] = "1";
  assert.equal(debugEnabled(), true);
  process.env["PI_SIDEBAR_DEBUG"] = "true";
  assert.equal(debugEnabled(), true);
  process.env["PI_SIDEBAR_DEBUG"] = "0";
  assert.equal(debugEnabled(), false);
  if (saved === undefined) delete process.env["PI_SIDEBAR_DEBUG"];
  else process.env["PI_SIDEBAR_DEBUG"] = saved;
});

test("dbg is silent when disabled, writes when enabled", () => {
  const orig = process.stderr.write.bind(process.stderr);
  const lines: string[] = [];
  process.stderr.write = ((chunk: string) => { lines.push(String(chunk)); return true; }) as typeof process.stderr.write;
  try {
    delete process.env["PI_SIDEBAR_DEBUG"];
    dbg("x", new Error("boom"));
    assert.equal(lines.length, 0);

    process.env["PI_SIDEBAR_DEBUG"] = "1";
    dbg("paint", new Error("boom"));
    dbg("write", "string err");
    assert.equal(lines.length, 2);
    assert.match(lines[0], /\[pi-sidebar:paint\] .*boom/);
    assert.match(lines[1], /\[pi-sidebar:write\] string err/);
  } finally {
    process.stderr.write = orig;
    delete process.env["PI_SIDEBAR_DEBUG"];
  }
});
