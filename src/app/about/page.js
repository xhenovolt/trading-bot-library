import { site } from "@/lib/site";

export const metadata = { title: "About", description: `Who runs ${site.name} and how bots are chosen.` };

export default function About() {
  return (
    <div className="wrap page">
      <h1>About</h1>
      <p className="lead">{site.name} explains trading bots honestly, so people can see the risk before they use one.</p>
      <h2>Our rules for publishing a bot</h2>
      <ul>
        <li>We write the bot ourselves and explain every step it takes.</li>
        <li>It has a stop-loss, a take-profit and a largest allowed stake.</li>
        <li>It is tested on a demo account, and the results are published even if they are poor.</li>
        <li>We never promise a profit.</li>
      </ul>
      <h2>Who runs this site</h2>
      <p>{site.operator ?? "To be confirmed before launch."}</p>
      <h2>How the site earns money</h2>
      <p>
        {site.earnsCommission === null && "To be confirmed before launch."}
        {site.earnsCommission === true &&
          "We may earn a commission from Deriv when people open an account through our referral link and trade. That means we can earn money even when you lose. It is why every bot’s results are published, losses included, and why you can use every bot without our link."}
        {site.earnsCommission === false && "It does not. We earn nothing when you sign up or trade."}
      </p>
      <h2>Contact</h2>
      <p>{site.contactEmail ? <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> : "To be confirmed before launch."}</p>
    </div>
  );
}
