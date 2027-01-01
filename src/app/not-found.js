import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Page not found</h1>
      <p className="lead">This page does not exist or has moved.</p>
      <p><Link href="/bots">See all bots</Link></p>
    </div>
  );
}
