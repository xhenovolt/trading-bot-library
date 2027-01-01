# Trading bot library

A Next.js 16 site that explains trading bots for Deriv Bot and offers them as XML downloads. It has no login,
no database, and never handles visitors' Deriv tokens.

```bash
npm install
npm run dev
```

Checks: `npm test`, `npm run lint`, `npm run build`.

## Where things are

- `src/lib/site.js`: name, domain, operator, contact and commission. All placeholders for now.
- `src/lib/bots.js`: the bots. The steps for publishing one are at the top of the file.
- `scripts/build-bots.mjs`: the bots' trading rules. `npm run build:bots` writes the XML files to `bots/`.
- `bots/`: bot files waiting for demo testing. Visitors cannot download these from the site.
- `public/bots/`: tested bot files that visitors can download.
- `src/lib/risk.js`: the risk calculator maths, tested in `tests/`.

## Testing a bot on demo

1. Download the file from `bots/` and import it into Deriv Bot, with the **demo account** selected.
2. The settings are at the top, under "Run once at start". Stakes are rounded to 2 decimals, so use an account
   in a normal currency such as USD, not crypto.
3. Press Reset, then Run. Each press of Run is a fresh run with its own take profit and stop loss.
4. Record the number of trades, wins, start and end balance and worst losing streak, then add them as `results`
   in `src/lib/bots.js`.

Changing the rules means editing `scripts/build-bots.mjs`, not the XML, and testing again.

## Before launch

- [ ] Fill in `src/lib/site.js`, then set `launched: true` (until then search engines are told not to index)
- [ ] Test each bot on a demo account and publish its results
- [ ] Check Deriv's current partner and branding rules
- [ ] Check whether a licence is needed where the site operates
