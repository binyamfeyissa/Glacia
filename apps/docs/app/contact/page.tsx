import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email us about a template, a broken download, or a refund.",
};

export default function ContactPage() {
  return (
    <div className="guides-page legal-page">
      <header className="guides-head">
        <h1 className="block-title">Contact</h1>
        <p className="block-desc legal-desc">
          Email us about a template, a broken download, or a refund.
        </p>
        <p className="legal-updated">Last updated 10 December 2026</p>
      </header>
      <div className="guide-body legal-body">
        <h2>Email</h2>
        <p>
          Write to us at{" "}
          <a href="mailto:binathemen@gmail.com">binathemen@gmail.com</a>.
        </p>
        <h2>What to write about</h2>
        <ul>
          <li>A download link that does not work</li>
          <li>A refund for a broken file</li>
          <li>A question about a template before you buy it</li>
        </ul>
        <p>We read every email and reply as soon as we can.</p>
      </div>
    </div>
  );
}
