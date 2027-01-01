import { Bricolage_Grotesque, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";
import Nav from "@/components/Nav";
import { site } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono" });

export const metadata = {
  ...(site.url ? { metadataBase: new URL(site.url) } : {}),
  title: { default: `${site.name}: trading bots explained`, template: `%s | ${site.name}` },
  description:
    "Trading bots for Deriv Bot, explained in plain words and published with their demo results, losses included.",
  ...(site.launched ? {} : { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="header">
          <div className="wrap header-row">
            <Link href="/" className="brand">{site.name}</Link>
            <Nav />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap">
            <p>
              <strong>You can lose all the money you trade with.</strong> Bots do not change that. This is not investment advice, and trading is not suitable for
              everyone.
            </p>
            <p>
              Deriv offers complex products, including options and CFDs, which carry significant risks. Trade only with
              money you can afford to lose.
            </p>
            <p>
              {site.name} is not run by Deriv.
              {site.earnsCommission && " We may earn a commission from Deriv if you open an account through our referral link."}
            </p>
            <ul className="footer-links">
              <li><Link href="/risk">Risk warning</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/about">About</Link></li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
