// Publishes a tested bot: npm run publish:bot -- <slug> <currency> <transactions.csv> [more.csv ...]
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { bots, getBot } from "../src/lib/bots.js";
import { results } from "../src/lib/results.js";
import { summarise } from "../src/lib/transactions.js";

const [slug, currency, ...csvs] = process.argv.slice(2);
const bot = getBot(slug);

try {
  if (!bot) throw new Error(`Unknown bot. Use one of: ${bots.map((b) => b.slug).join(", ")}`);
  if (!/^[A-Z]{3}$/.test(currency ?? "") || !csvs.length) {
    throw new Error("Use: npm run publish:bot -- <slug> <currency, such as USD> <transactions.csv> [more.csv ...]");
  }
  const summary = summarise(csvs.map((f) => readFileSync(f, "utf8")), bot, currency);
  const root = new URL("../", import.meta.url);
  copyFileSync(new URL(`bots/${slug}.xml`, root), new URL(`public/bots/${slug}.xml`, root));
  writeFileSync(
    new URL("src/lib/results.js", root),
    `// Written by \`npm run publish:bot\`. Do not edit by hand.\nexport const results = ${JSON.stringify({ ...results, [slug]: summary }, null, 2)};\n`,
  );
  console.log(`${bot.name} is ready to publish:`, summary);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
