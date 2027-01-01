// Turns Deriv Bot's "Transactions" CSV downloads into the results shown on a bot's page.

const COLUMNS = {
  market: "Market",
  buyId: "Reference ID (buy)",
  sellId: "Reference ID (sell)",
  barrier: "Barrier",
  start: "Start Time",
  stake: "Buy Price",
  profit: "Profit/Loss",
};

export const MIN_TRADES = 300;

const isNumber = (s) => s !== "" && Number.isFinite(Number(s));

export function parseTransactions(csv) {
  const [head, ...lines] = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  const names = (head ?? "").split(",").map((c) => c.trim());
  const at = {};
  for (const [key, name] of Object.entries(COLUMNS)) {
    at[key] = names.indexOf(name);
    if (at[key] < 0) throw new Error(`This is not a Deriv Bot transactions file: the "${name}" column is missing.`);
  }
  const trades = [];
  lines.forEach((line, i) => {
    const cells = line.split(",").map((c) => c.trim());
    if (cells.length !== names.length) throw new Error(`Line ${i + 2} is damaged or cut short.`);
    const row = Object.fromEntries(Object.keys(COLUMNS).map((k) => [k, cells[at[k]]]));
    if (!isNumber(row.sellId)) return; // still open when the file was saved
    if (!isNumber(row.stake) || !isNumber(row.profit)) throw new Error(`Line ${i + 2} has no stake or profit.`);
    const date = row.start.match(/^(\d{4})-(\d{1,2})-(\d{1,2}) (\d{2}:\d{2}:\d{2})/);
    if (!date) throw new Error(`Line ${i + 2} has a start time that cannot be read.`);
    const day = `${date[1]}-${date[2].padStart(2, "0")}-${date[3].padStart(2, "0")}`;
    trades.push({ ...row, stake: Number(row.stake), profit: Number(row.profit), day, when: `${day} ${date[4]}` });
  });
  return trades;
}

export function summarise(files, bot, currency) {
  // The same trade can be in two downloads, so keep one copy of each.
  const unique = new Map(files.flatMap(parseTransactions).map((t) => [t.buyId, t]));
  const trades = [...unique.values()].sort(
    (a, b) => a.when.localeCompare(b.when) || Number(a.buyId) - Number(b.buyId),
  );
  if (trades.length < MIN_TRADES) {
    throw new Error(`Only ${trades.length} trades. At least ${MIN_TRADES} are needed before results are published.`);
  }
  for (const t of trades) {
    if (!t.market.startsWith(bot.market)) throw new Error(`Found a trade on "${t.market}", but ${bot.name} trades ${bot.market}.`);
    if (bot.barriers && !bot.barriers.includes(Number(t.barrier))) {
      throw new Error(`Found a trade with barrier ${t.barrier}, which ${bot.name} never uses. Was another bot running?`);
    }
  }
  const sum = (key) => Math.round(trades.reduce((n, t) => n + t[key], 0) * 100) / 100;
  let streak = 0;
  let worst = 0;
  for (const t of trades) {
    streak = t.profit < 0 ? streak + 1 : 0;
    worst = Math.max(worst, streak);
  }
  return {
    trades: trades.length,
    wins: trades.filter((t) => t.profit >= 0).length,
    worstLosingStreak: worst,
    staked: sum("stake"),
    profit: sum("profit"),
    currency,
    from: trades[0].day,
    to: trades.at(-1).day,
  };
}
