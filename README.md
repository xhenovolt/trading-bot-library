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
4. Collect at least 300 trades. When the bot is stopped, open the Transactions tab and press Download. Press Reset
   before testing a different bot, so their trades do not mix.
5. Publish the results, good or bad, using every file you downloaded:

```bash
npm run publish:bot -- fixed-stake-over USD Transactions-1.csv Transactions-2.csv
```

This works out the results, refuses files from the wrong bot or market, and unlocks the download.

Changing the rules means editing `scripts/build-bots.mjs`, not the XML, and testing again.

## Before launch

- [ ] Apply to Deriv's partner programme, then put your own link in `referralUrl`
- [ ] Fill in the rest of `src/lib/site.js`, then set `launched: true` (until then search engines are told not to index). `npm test` fails if anything is missing
- [ ] Test each bot on a demo account and publish its results
- [ ] Confirm Deriv's current rules, below
- [ ] Ask the regulator whether a licence is needed where the site operates

## Deriv's rules for partners

Taken from search summaries on 1 January 2027, not from the full pages. Read the originals before launch:
[guidelines](https://deriv.com/terms-and-conditions/important-guidelines),
[compliance guide](https://partners-academy.deriv.com/articles/partner-compliance-guide),
[guidebook](https://docs.deriv.com/tnc/business-partners-guide-english.pdf).

- Keep "Deriv" out of the domain and social media names, and do not copy its colours or name.
- Show a risk warning in the header or footer. Our footer uses part of the
  guidebook's text. Deriv's own pages word it differently, so confirm the full current text with them.
- Say clearly that you are a Deriv affiliate. Where the Deriv logo is used, put "Powered by" before it.
- Never promise guaranteed income or easy money.
- Do not mention Deriv's licences or regulators, or copy blocks of text from its site.
