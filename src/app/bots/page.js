import BotList from "@/components/BotList";

export const metadata = { title: "Bots", description: "Every bot in the library, with how it trades and how risky it is." };

export default function BotsPage() {
  return (
    <div className="wrap page">
      <h1>Bots</h1>
      <p className="lead">
        The filled digits are the ones that win. More winning digits means winning more often, but each win pays less.
      </p>
      <BotList />
    </div>
  );
}
