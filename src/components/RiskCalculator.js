"use client";

import { useState } from "react";
import { losingStreak, streakChance } from "@/lib/risk";

const fields = [
  { key: "balance", label: "Balance", min: 1, max: 1000000, step: "any" },
  { key: "stake", label: "First stake", min: 0.01, max: 1000000, step: "any" },
  { key: "multiplier", label: "Multiply stake after a loss by", min: 1, max: 20, step: "any", hint: "1 keeps the stake the same. 2 doubles it." },
  { key: "win", label: "Chance of winning each trade (%)", min: 1, max: 99, step: "any", hint: "Even or Odd is about 50. Over 1 is about 80." },
  { key: "trades", label: "Number of trades", min: 1, max: 5000, step: 1 },
];

const money = (n) => n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function percent(p) {
  if (p <= 0) return "0%";
  if (p < 0.001) return "less than 0.1%";
  if (p > 0.999) return "more than 99.9%";
  return `${(p * 100).toFixed(1)}%`;
}

function problem(field, raw) {
  const n = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(n)) return "Enter a number.";
  if (n < field.min || n > field.max) return `Enter a number from ${field.min} to ${field.max.toLocaleString("en")}.`;
  if (field.step === 1 && !Number.isInteger(n)) return "Enter a whole number.";
  return null;
}

export default function RiskCalculator() {
  const [values, setValues] = useState({ balance: "100", stake: "1", multiplier: "2", win: "50", trades: "200" });
  const errors = Object.fromEntries(fields.map((f) => [f.key, problem(f, values[f.key])]));
  const valid = Object.values(errors).every((e) => !e);

  return (
    <div className="calc">
      <form onSubmit={(e) => e.preventDefault()}>
        {fields.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            <input
              id={f.key}
              type="number"
              inputMode="decimal"
              min={f.min}
              max={f.max}
              step={f.step}
              value={values[f.key]}
              aria-invalid={Boolean(errors[f.key])}
              aria-describedby={errors[f.key] || f.hint ? `${f.key}-note` : undefined}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            />
            {(errors[f.key] || f.hint) && (
              <p id={`${f.key}-note`} className={errors[f.key] ? "error" : "hint"}>{errors[f.key] ?? f.hint}</p>
            )}
          </div>
        ))}
      </form>
      <div>{valid ? <Result values={values} /> : <p>Correct the marked field to see the result.</p>}</div>
    </div>
  );
}

function Result({ values }) {
  const [balance, stake, multiplier, win, trades] = ["balance", "stake", "multiplier", "win", "trades"].map((k) => Number(values[k]));
  const { rows, nextStake, runsOut, lost } = losingStreak({ balance, stake, multiplier });

  if (rows.length === 0) return <p className="verdict" aria-live="polite">Your first stake is bigger than your balance.</p>;

  const n = rows.length;
  const chance = streakChance({ winChance: win / 100, length: n, trades });
  const shown = rows.slice(0, 12);

  return (
    <>
      <div aria-live="polite">
        {runsOut ? (
          <>
            <p className="verdict">{n} {n === 1 ? "loss" : "losses in a row"} and you cannot place the next bet.</p>
            <p>
              You would have lost {money(lost)} and need {money(nextStake)} for the next stake. The chance of this
              happening at least once in {trades.toLocaleString("en")} trades is <strong>{percent(chance)}</strong>.
            </p>
          </>
        ) : (
          <>
            <p className="verdict">Your balance covers at least {n} losses in a row.</p>
            <p>You would have lost {money(lost)} by then. A slow loss over many trades can still empty the account.</p>
          </>
        )}
      </div>
      <table>
        <caption>Stake and total lost after each loss in a row</caption>
        <thead><tr><th scope="col">Loss</th><th scope="col">Stake</th><th scope="col">Total lost</th></tr></thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.loss}><td>{r.loss}</td><td>{money(r.stake)}</td><td>{money(r.lost)}</td></tr>
          ))}
        </tbody>
      </table>
      {rows.length > shown.length && <p className="hint">Showing the first {shown.length} of {n} losses.</p>}
    </>
  );
}
