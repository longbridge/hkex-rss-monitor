import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as state from "./state.ts";

// state.ts writes to a relative ".save" dir, so run these tests in a temp cwd.
const originalCwd = process.cwd();
let tmp: string;

beforeEach(async () => {
  tmp = await mkdtemp(join(tmpdir(), "hkex-state-"));
  process.chdir(tmp);
});

afterEach(async () => {
  process.chdir(originalCwd);
  await rm(tmp, { recursive: true, force: true });
});

test("load returns null when never checked", async () => {
  expect(await state.load("channel-1")).toBeNull();
});

test("save then load round-trips", async () => {
  const date = new Date("2024-01-09T09:37:24.000Z");
  await state.save("channel-1", date);
  expect((await state.load("channel-1"))?.getTime()).toBe(date.getTime());
});

test("load parses the nanosecond format written by the Navi version", async () => {
  await Bun.write(".save/channel-1.state", "2026-07-09T09:45:04.000000000+08:00");
  expect((await state.load("channel-1"))?.toISOString()).toBe("2026-07-09T01:45:04.000Z");
});

test("load returns null on an unparsable state file", async () => {
  await Bun.write(".save/channel-1.state", "garbage");
  expect(await state.load("channel-1")).toBeNull();
});

test("isNew", async () => {
  const date = new Date("2024-01-09T09:37:24.000Z");
  expect(await state.isNew("channel-1", date)).toBe(true);

  await state.save("channel-1", date);
  expect(await state.isNew("channel-1", date)).toBe(false);
  expect(await state.isNew("channel-1", new Date(date.getTime() - 1000))).toBe(false);
  expect(await state.isNew("channel-1", new Date(date.getTime() + 1000))).toBe(true);
});
