import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { losingStreak, streakChance } from "../src/lib/risk.js";
import { bots, getResults } from "../src/lib/bots.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test("doubling from 1 with 100 covers six losses", () => {
  const r = losingStreak({ stake: 1, multiplier: 2, balance: 100 });
  assert.deepEqual(r.rows.map((x) => x.stake), [1, 2, 4, 8, 16, 32]);
  assert.equal(r.lost, 63);
  assert.equal(r.nextStake, 64);
  assert.equal(r.runsOut, true);
});

test("a balance that is used up exactly still covers the last stake", () => {
  const r = losingStreak({ stake: 0.1, multiplier: 1, balance: 0.3 });
  assert.equal(r.rows.length, 3);
});

test("a stake above the balance covers nothing", () => {
  assert.equal(losingStreak({ stake: 5, multiplier: 2, balance: 1 }).rows.length, 0);
});

test("streak chance matches values worked out by hand", () => {
  near(streakChance({ winChance: 0.5, length: 1, trades: 1 }), 0.5);
  near(streakChance({ winChance: 0.5, length: 2, trades: 3 }), 3 / 8);
  near(streakChance({ winChance: 0.8, length: 2, trades: 2 }), 0.04);
  assert.equal(streakChance({ winChance: 0.5, length: 4, trades: 3 }), 0);
});

test("streak chance matches a full count of every outcome", () => {
  const n = 12, len = 3, p = 0.8;
  let total = 0;
  for (let m = 0; m < 2 ** n; m++) {
    const s = m.toString(2).padStart(n, "0"); // 1 = loss
    if (!s.includes("1".repeat(len))) continue;
    const losses = [...s].filter((c) => c === "1").length;
    total += (1 - p) ** losses * p ** (n - losses);
  }
  near(streakChance({ winChance: p, length: len, trades: n }), total);
});

test("every bot has a file, and published bots can be downloaded", () => {
  assert.equal(new Set(bots.map((b) => b.slug)).size, bots.length);
  for (const bot of bots) {
    assert.ok(existsSync(new URL(`../bots/${bot.slug}.xml`, import.meta.url)), bot.slug);
    if (getResults(bot)) assert.ok(existsSync(new URL(`../public/bots/${bot.slug}.xml`, import.meta.url)), bot.slug);
  }
});
