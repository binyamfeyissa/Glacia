import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for buying and using Glacia templates.",
};

export default function TermsPage() {
  return (
    <div className="guides-page legal-page">
      <header className="guides-head">
        <h1 className="block-title">Terms of Service</h1>
        <p className="block-desc legal-desc">
          The terms for buying and using Glacia templates.
        </p>
        <p className="legal-updated">Last updated 10 December 2026</p>
      </header>
      <div className="guide-body legal-body">
        <h2>What you are buying</h2>
        <p>
          Glacia sells Liquid Glass UI templates for React web apps and React Native
          mobile apps. Each template costs $8 as a one-time payment. There is no subscription.
        </p>
        <h2>Payment and delivery</h2>
        <p>
          Payments are processed by Dodo Payments, our merchant of record. After payment, Dodo
          emails you a download link for the template ZIP file, which contains the template
          source code. You do not need an account or a login to buy or download a template.
        </p>
        <h2>License</h2>
        <p>
          When you buy a template, you get a license to use it in your own projects, including
          commercial projects. You may not resell, redistribute, share, or re-publish the
          template source code itself, and you may not sell it as your own template.
        </p>
        <h2>The library</h2>
        <p>
          The templates are built with Glacia, an open-source component library released under
          the MIT license. The paid templates themselves are not MIT licensed; they are sold
          under the template license above.
        </p>
        <h2>Changes to these terms</h2>
        <p>
          We may update these terms from time to time. The terms in place when you buy a
          template apply to that purchase.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about these terms? Email us at{" "}
          <a href="mailto:binathemen@gmail.com">binathemen@gmail.com</a> or visit the{" "}
          <Link href="/contact">contact page</Link>.
        </p>
      </div>
    </div>
  );
}
