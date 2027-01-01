import Link from "next/link";
import BotList from "@/components/BotList";
import { losingStreak } from "@/lib/risk";

const streak = losingStreak({ stake: 1, multiplier: 2, balance: 127 }).rows;

export default function Home() {
  const biggest = streak.at(-1);
  return (
    <>
      <section className="hero wrap">
        <div>
          <h1>Trading bots, with the losses shown</h1>
          <p className="lead">
            Each bot is explained in plain words and tested on a demo account. We publish its results before you
            can download it, including the bad runs.
          </p>
          <p className="actions">
            <Link className="button" href="/bots">See the bots</Link>
            <Link href="/risk-calculator">Check your risk first</Link>
          </p>
        </div>
        <figure className="bars">
          <div role="img" aria-label={`Stakes when doubling after each loss: ${streak.map((r) => r.stake).join(", ")}`}>
            {streak.map((r) => (
              <div className="bar" key={r.loss}>
                <span>{r.stake}</span>
                <i style={{ height: `calc((100% - 1.6rem) * ${r.stake / biggest.stake})` }} />
              </div>
            ))}
          </div>
          <figcaption>
            Doubling a stake of 1 after every loss. {streak.length} losses in a row cost {biggest.lost}.
          </figcaption>
        </figure>
      </section>

      <section className="wrap section">
        <h2>The bots</h2>
        <p className="intro">A bot can only be downloaded after its demo test, with the results shown on its page.</p>
        <BotList />
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>We never ask for your account</h2>
          <div>
            <p>
              There is no login here, and no place to paste an API token. You download a file and load it into
              Deriv Bot yourself, so your account stays between you and Deriv.
            </p>
            <p>If any bot site asks for your API token, whoever holds it may be able to trade with your money.</p>
            <p><Link href="/how-to-use">How to load a bot</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
