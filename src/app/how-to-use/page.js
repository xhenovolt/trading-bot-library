import Link from "next/link";
import AccountLink from "@/components/AccountLink";
import { DERIV_BOT_URL } from "@/lib/site";

export const metadata = { title: "How to use", description: "How to load a bot file into Deriv Bot and try it on a demo account." };

export default function HowToUse() {
  return (
    <div className="wrap page">
      <h1>How to use a bot</h1>
      <p className="lead">You need a Deriv account with its demo account, and a bot file from this site.</p>
      <AccountLink />
      <ol className="steps">
        <li><h2>Download the bot</h2><p>Open the bot’s page, read how it trades, then download its XML file.</p></li>
        <li><h2>Open Deriv Bot and choose your demo account</h2><p>Go to <a href={DERIV_BOT_URL}>Deriv Bot</a> and log in there. Check that the demo account is selected before anything else.</p></li>
        <li><h2>Import the file</h2><p>In Bot Builder, choose Import, then Local, and pick the file. You can also drag the file onto the workspace.</p></li>
        <li><h2>Set your limits</h2><p>Set the stake, take-profit and stop-loss. Use the <Link href="/risk-calculator">risk calculator</Link> to see what a losing streak would cost.</p></li>
        <li><h2>Run it and watch</h2><p>Press Run. Keep the tab open, because the bot works in your browser and can stop if you close it.</p></li>
      </ol>
      <h2>Before using real money</h2>
      <p>Let the bot run for many trades on demo, over several days. A good first hour tells you very little.</p>
      <h2>If a file will not load</h2>
      <p>Download it again and check that its name ends in .xml. A file that was changed or cut short will not import.</p>
    </div>
  );
}
