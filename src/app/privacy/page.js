import { site } from "@/lib/site";

export const metadata = { title: "Privacy", description: `What ${site.name} does and does not collect.` };

export default function Privacy() {
  return (
    <div className="wrap page">
      <h1>Privacy</h1>
      <p className="lead">This site has no accounts, no tracking and no cookies of its own.</p>
      <ul>
        <li>We never ask for your Deriv login, password or API token.</li>
        <li>Numbers you type into the risk calculator stay in your browser.</li>
        <li>The company that hosts the site may keep standard technical logs, such as IP addresses, for security.</li>
        <li>Links to Deriv take you to its own site, which has its own privacy policy.</li>
        {site.earnsCommission && (
          <li>If you use our referral link, Deriv can tell that you came from this site, so that it can pay us.</li>
        )}
      </ul>
      <p>If this changes, we will update this page first.</p>
    </div>
  );
}
