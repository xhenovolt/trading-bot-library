import { site } from "@/lib/site";

// The only place the referral link appears, so the disclosure is always beside it.
// Shows nothing until the link exists.
export default function AccountLink() {
  if (!site.earnsCommission || !site.referralUrl) return null;
  return (
    <p>
      No Deriv account? <a href={site.referralUrl} rel="sponsored noopener">Open one with our referral link</a>.
      We may earn a commission if you use it. You can also go to Deriv directly.
    </p>
  );
}
