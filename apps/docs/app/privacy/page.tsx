import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Glacia handles website analytics, purchases, and email.",
};

export default function PrivacyPage() {
  return (
    <div className="guides-page legal-page">
      <header className="guides-head">
        <h1 className="block-title">Privacy Policy</h1>
        <p className="block-desc legal-desc">
          How Glacia handles website analytics, purchases, and email.
        </p>
        <p className="legal-updated">Last updated 10 December 2026</p>
      </header>
      <div className="guide-body legal-body">
        <h2>Website analytics</h2>
        <p>
          This website uses Microsoft Clarity to understand how visitors use the site.
          Clarity records visits, clicks, scrolling, heatmaps, and session recordings so
          we can find pages and controls that are difficult to use. Microsoft processes
          this analytics data for us. There are no Glacia accounts and no sign-in.
        </p>
        <p>
          You can read Microsoft&apos;s privacy information at{" "}
          <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">
            privacy.microsoft.com/privacystatement
          </a>
          .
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
