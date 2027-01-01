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
- `public/bots/`: the XML files.
- `src/lib/risk.js`: the risk calculator maths, tested in `tests/`.

## Before launch

- [ ] Fill in `src/lib/site.js`, then set `launched: true` (until then search engines are told not to index)
- [ ] Test each bot on a demo account and publish its results
- [ ] Check Deriv's current partner and branding rules
- [ ] Check whether a licence is needed where the site operates
