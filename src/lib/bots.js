// The bot library. Each bot's file is bots/<slug>.xml, made by scripts/build-bots.mjs.
// Visitors can download a bot only once it has demo results, which are added with
// `npm run publish:bot` (see README).
//
// barriers: the digit predictions the bot can use, to spot trades from another bot.
import { results } from "./results.js";

export const bots = [
  {
    slug: "fixed-stake-over",
    name: "Fixed Stake Over",
    summary: "Bets that the last digit will be over 1, with the same stake every time.",
    market: "Volatility 25 (1s)",
    contract: "Digits: Over 1, one tick",
    risk: "Lower",
    riskWhy: "The stake never grows, so losses add up slowly. Each win also pays little.",
    winningDigits: [2, 3, 4, 5, 6, 7, 8, 9],
    barriers: [1],
    steps: [
      "Buy an Over 1 contract with your chosen stake.",
      "Win or lose, keep the stake the same.",
      "Stop at your take-profit, or after the maximum number of trades.",
      "Stop before any trade that could go past your stop-loss.",
    ],
  },
  {
    slug: "capped-recovery",
    name: "Capped Recovery",
    summary: "Trades Over 1, then tries to win a loss back with a limited number of bigger bets.",
    market: "Volatility 25 (1s)",
    contract: "Digits: Over 1, then Over 4 after a loss",
    risk: "High",
    riskWhy: "Recovery bets are larger and win only about half the time. The cap limits the damage but does not remove it.",
    winningDigits: [2, 3, 4, 5, 6, 7, 8, 9],
    recoveryDigits: [5, 6, 7, 8, 9],
    barriers: [1, 4],
    steps: [
      "Buy an Over 1 contract with the starting stake.",
      "After a loss, switch to Over 4 with a stake sized to win the loss back, up to the maximum stake.",
      "After three lost recovery bets, accept the loss and go back to the starting stake.",
      "Stop at your take-profit, after the maximum number of trades, or before any trade that could go past your stop-loss.",
    ],
  },
  {
    slug: "even-odd",
    name: "Even or Odd",
    summary: "Bets on an even last digit with a fixed stake. The simplest bot to learn from.",
    market: "Volatility 25 (1s)",
    contract: "Digits: Even, one tick",
    risk: "Medium",
    riskWhy: "It wins about half the time, so long losing streaks are normal even with a fixed stake.",
    winningDigits: [0, 2, 4, 6, 8],
    steps: [
      "Buy an Even contract with your chosen stake.",
      "Win or lose, keep the stake the same.",
      "Stop at your take-profit, or after the maximum number of trades.",
      "Stop before any trade that could go past your stop-loss.",
    ],
  },
];

export const getBot = (slug) => bots.find((bot) => bot.slug === slug);

export const getResults = (bot) => results[bot.slug];

export const isPublished = (bot) => Boolean(getResults(bot));
