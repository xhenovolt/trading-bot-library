import Link from "next/link";
import { notFound } from "next/navigation";
import DigitStrip from "@/components/DigitStrip";
import { bots, getBot, getResults } from "@/lib/bots";

export const dynamicParams = false;

export function generateStaticParams() {
  return bots.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const bot = getBot((await params).slug);
  return bot ? { title: bot.name, description: bot.summary } : {};
}

export default async function BotPage({ params }) {
  const bot = getBot((await params).slug);
  if (!bot) notFound();
  const results = getResults(bot);

  return (
    <article className="wrap page">
      <p><Link href="/bots">All bots</Link></p>
      <h1>{bot.name}</h1>
      <p className="lead">{bot.summary}</p>

      <div className="strips">
        <DigitStrip winning={bot.winningDigits} label="Main trade" />
        {bot.recoveryDigits && <DigitStrip winning={bot.recoveryDigits} label="Recovery trade" />}
      </div>

      <dl className="facts">
        <div><dt>Market</dt><dd>{bot.market}</dd></div>
        <div><dt>Contract</dt><dd>{bot.contract}</dd></div>
        <div><dt>Risk</dt><dd>{bot.risk}. {bot.riskWhy}</dd></div>
      </dl>

      <h2>How it trades</h2>
      <ol>{bot.steps.map((step) => <li key={step}>{step}</li>)}</ol>

      <h2>Demo results</h2>
      {results ? <Results results={results} /> : <p>Not tested yet. Results will appear here after a demo run, whether they are good or bad.</p>}

      <h2>Download</h2>
      {results ? (
        <>
          <p>Run it on your demo account first. Past results do not tell you what will happen next.</p>
          <p className="actions">
            <a className="button" href={`/bots/${bot.slug}.xml`} download>Download {bot.name}</a>
            <Link href="/how-to-use">How to load it</Link>
          </p>
        </>
      ) : (
        <p>You can download this bot once it has been tested on a demo account.</p>
      )}
    </article>
  );
}

function Results({ results: r }) {
  const money = (n) => `${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${r.currency}`;
  return (
    <dl className="facts">
      <div><dt>Result</dt><dd>{r.profit < 0 ? "Lost" : "Made"} {money(Math.abs(r.profit))} after staking {money(r.staked)} in total</dd></div>
      <div><dt>Trades</dt><dd>{r.trades.toLocaleString("en")}: {r.wins.toLocaleString("en")} won, {(r.trades - r.wins).toLocaleString("en")} lost</dd></div>
      <div><dt>Worst losing streak</dt><dd>{r.worstLosingStreak} in a row</dd></div>
      <div><dt>Dates</dt><dd>{r.from} to {r.to}, on a demo account with virtual money</dd></div>
    </dl>
  );
}
