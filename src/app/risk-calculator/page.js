import RiskCalculator from "@/components/RiskCalculator";

export const metadata = { title: "Risk calculator", description: "See how fast stakes grow in a losing streak, and how likely that streak is." };

export default function RiskCalculatorPage() {
  return (
    <div className="wrap page wide">
      <h1>Risk calculator</h1>
      <p className="lead">Many bots raise the stake after a loss. See how many losses in a row your balance could take.</p>
      <RiskCalculator />
      <h2>What this assumes</h2>
      <p>
        Every trade has the same chance of winning, and earlier trades do not affect later ones. It looks only at
        losing streaks from your starting balance and leaves out winnings along the way. Real results will differ.
      </p>
    </div>
  );
}
