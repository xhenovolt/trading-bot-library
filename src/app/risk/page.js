import Link from "next/link";

export const metadata = { title: "Risk warning", description: "What you should know before using a trading bot." };

export default function Risk() {
  return (
    <div className="wrap page">
      <h1>Risk warning</h1>
      <p className="lead">Trading digital options can lose you all the money you put in, often quickly.</p>
      <ul>
        <li>A bot follows fixed rules. It does not know what the market will do next.</li>
        <li>Past digits and past results do not predict the next trade.</li>
        <li>Raising the stake after a loss can turn a few losses into a very large one.</li>
        <li>A demo account uses virtual money. Real results can be different.</li>
        <li>Never trade with borrowed money or with money you need for living costs.</li>
      </ul>
      <p>Nothing on this site is financial advice. Trading may be restricted or illegal where you live, so check your local rules first.</p>
      <p>If you feel you cannot stop trading or are chasing losses, stop and talk to someone you trust.</p>
      <p><Link href="/risk-calculator">Work out your risk</Link></p>
    </div>
  );
}
