import test from "node:test";
import assert from "node:assert/strict";
import { getBot } from "../src/lib/bots.js";
import { MIN_TRADES, parseTransactions, summarise } from "../src/lib/transactions.js";

const head = "Market,Reference ID (buy),Reference ID (sell),Barrier,Start Time,Entry Spot,Entry Spot Time,Exit Spot,Exit Spot Time,Buy Price,Profit/Loss";
const two = (n) => String(n).padStart(2, "0");
// Trade n of a made-up history: every fifth trade loses, and so do trades 10 to 13.
const row = (n, over = {}) => {
  const t = { market: "Volatility 25 (1s) Index", sell: 9000 + n, barrier: 1, profit: n % 5 === 0 || (n >= 10 && n <= 13) ? -1 : 0.2, ...over };
  const time = `2027-1-${n < 150 ? 2 : 3} ${two(Math.floor((n % 150) / 60))}:${two((n % 150) % 60)}:00 GMT`;
  return [t.market, 1000 + n, t.sell, t.barrier, time, 1, 1, 1, 1, 1, t.profit].join(",");
};
const file = (from, to, over) => [head, ...Array.from({ length: to - from }, (_, i) => row(from + i, over)).reverse()].join("\n");
const bot = getBot("fixed-stake-over");

test("adds up trades, ignoring order and repeats between files", () => {
  const r = summarise([file(150, 300), ` ${file(0, 200)}`], bot, "USD");
  const losses = 60 + 3; // every fifth, plus 11, 12 and 13
  assert.deepEqual(r, {
    trades: 300, wins: 300 - losses, worstLosingStreak: 4, staked: 300,
    profit: Math.round((0.2 * (300 - losses) - losses) * 100) / 100,
    currency: "USD", from: "2027-01-02", to: "2027-01-03",
  });
});

test("skips trades that were still open", () => {
  assert.equal(parseTransactions([head, row(1), row(2, { sell: "", profit: "" })].join("\n")).length, 1);
});

test("refuses files that would give misleading results", () => {
  assert.throws(() => summarise([file(0, MIN_TRADES - 1)], bot, "USD"), /Only 299 trades/);
  assert.throws(() => summarise([file(0, 300, { market: "Volatility 100 Index" })], bot, "USD"), /Volatility 100/);
  assert.throws(() => summarise([file(0, 300, { barrier: 4 })], bot, "USD"), /barrier 4/);
  assert.throws(() => parseTransactions("Date,Time,Message\na,b,c"), /not a Deriv Bot/);
  assert.throws(() => parseTransactions(`${head}\nVolatility 25,1,2`), /Line 2/);
});
