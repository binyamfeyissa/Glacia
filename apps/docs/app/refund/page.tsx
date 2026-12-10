import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Templates are digital downloads, so sales are final once the file is downloaded — with one exception.",
};

export default function RefundPage() {
  return (
    <div className="guides-page legal-page">
      <header className="guides-head">
        <h1 className="block-title">Refund Policy</h1>
        <p className="block-desc legal-desc">
          Templates are digital downloads, so sales are final once the file is downloaded — with
          one exception.
        </p>
        <p className="legal-updated">Last updated 10 December 2026</p>
      </header>
      <div className="guide-body legal-body">
        <h2>Digital downloads</h2>
        <p>
          Templates are digital files delivered immediately by email. Because of that, sales are
          final once the file is downloaded.
        </p>
        <h2>Before you buy</h2>
        <p>
          Every template page shows screenshots of every page of the template, so you can see
          exactly what you are buying before you pay.
        </p>
        <h2>If something is wrong</h2>
        <p>
          If your download link does not work, or the file you receive is broken, email us at{" "}
          <a href="mailto:binathemen@gmail.com">binathemen@gmail.com</a> and we will fix it or
          refund your purchase.
        </p>
      </div>
    </div>
  );
}
