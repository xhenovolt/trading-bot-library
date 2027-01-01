import Link from "next/link";
import DigitStrip from "./DigitStrip";
import { bots, isPublished } from "@/lib/bots";

export default function BotList() {
  return (
    <ul className="bot-list">
      {bots.map((bot) => (
        <li key={bot.slug}>
          <div>
            <h3><Link href={`/bots/${bot.slug}`}>{bot.name}</Link></h3>
            <p>{bot.summary}</p>
            <p className="meta">
              {bot.risk} risk. {isPublished(bot) ? "Ready to download." : "Not ready yet: waiting for demo testing."}
            </p>
          </div>
          <DigitStrip winning={bot.winningDigits} label="Main trade" />
        </li>
      ))}
    </ul>
  );
}
