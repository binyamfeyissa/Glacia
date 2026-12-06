import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Glacia handles your information. In short: this website collects none.",
};

export default function PrivacyPage() {
  return (
    <div className="guides-page">
      <header className="guides-head">
        <p className="docs-kicker">Legal</p>
        <h1 className="block-title">Privacy Policy</h1>
        <p className="block-desc" style={{ maxWidth: "62ch" }}>
          How Glacia handles your information. In short: this website collects none.
        </p>
      </header>
      <div className="guide-body">
        <h2>What this website collects</h2>
        <p>
          This website collects no personal information. There are no accounts and no sign-in.
        </p>
        <h2>Purchases</h2>
        <p>
          Purchases are processed by Dodo Payments, our merchant of record. Your payment details
          go to Dodo, not to us. We do not see or store your card details. Dodo&apos;s own
          privacy policy is at{" "}
          <a
            href="https://dodopayments.com/privacy-policy"
            target="_blank"
            rel="noreferrer"
          >
            dodopayments.com/privacy-policy
          </a>
          .
        </p>
        <h2>Email</h2>
        <p>
          If you email us, we use your email address only to reply to you. We do not share it
          with anyone, and we do not use it for marketing.
        </p>
      </div>
    </div>
  );
}
