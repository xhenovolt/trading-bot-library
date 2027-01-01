// Everything that is still to be decided about the site lives here.
// Leave a value as null until it is real: pages say "to be confirmed" instead.
export const site = {
  name: "Bot Library", // placeholder name
  url: null, // e.g. "https://example.com"
  operator: null, // the person or company that runs the site
  contactEmail: null,
  earnsCommission: true,
  referralUrl: null, // your own link from Deriv, once it has approved you as a partner
  launched: false, // false keeps search engines away
};

export const nav = [
  { href: "/bots", label: "Bots" },
  { href: "/how-to-use", label: "How to use" },
  { href: "/risk-calculator", label: "Risk calculator" },
  { href: "/about", label: "About" },
];

export const DERIV_BOT_URL = "https://deriv.com/trading-platforms/deriv-bot";
