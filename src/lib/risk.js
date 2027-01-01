// Stakes during a losing streak when every loss multiplies the next stake.
// Ends at `maxRows`, or at the first stake the balance cannot cover.
export function losingStreak({ stake, multiplier, balance, maxRows = 50 }) {
  const rows = [];
  let next = stake;
  let lost = 0;
  while (rows.length < maxRows) {
    if (lost + next > balance + 1e-9) {
      return { rows, lost, nextStake: next, runsOut: true };
    }
    lost += next;
    rows.push({ loss: rows.length + 1, stake: next, lost });
    next *= multiplier;
  }
  return { rows, lost, nextStake: next, runsOut: false };
}

// Chance of at least one run of `length` losses in a row within `trades`
// independent trades. state[i] = chance of being on a run of i losses now,
// having never reached `length`.
export function streakChance({ winChance, length, trades }) {
  if (length <= 0) return 1;
  if (length > trades) return 0;
  const lose = 1 - winChance;
  let state = new Array(length).fill(0);
  state[0] = 1;
  let hit = 0;
  for (let t = 0; t < trades; t++) {
    const next = new Array(length).fill(0);
    for (let i = 0; i < length; i++) {
      next[0] += state[i] * winChance;
      if (i + 1 === length) hit += state[i] * lose;
      else next[i + 1] += state[i] * lose;
    }
    state = next;
  }
  return Math.min(1, hit);
}
