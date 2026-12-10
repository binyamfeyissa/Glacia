import { TemplatesCatalog } from "../../components/templates-catalog";

export default function TemplatesPage() {
  return (
    <div className="templates-page">
      <section className="templates-hero">
        <div className="templates-hero-inner">
          <h1 className="templates-title">Full apps, built with Glacia.</h1>
          <p className="templates-subtitle">
            47 complete apps assembled from the Glacia components documented on this
            site. Three are free. The other 44 — 22 web and 22 mobile — cost $8 each.
          </p>
        </div>
      </section>

      <TemplatesCatalog />

      <section className="templates-faq">
        <h3>How buying works</h3>
        <div className="faq-item">
          <h4>How do I get a template after paying?</h4>
          <p>
            Checkout sends you an email with your order confirmation and a private download
            link. Paid templates are never posted publicly — the link in your email is the
            only copy.
          </p>
        </div>
        <div className="faq-item">
          <h4>What can I build with a template?</h4>
          <p>
            Unlimited personal and commercial projects of your own. The one rule: do not
            redistribute or resell the template itself.
          </p>
        </div>
        <div className="faq-item">
          <h4>Can I buy a template now?</h4>
          <p>
            Yes. The three free templates download directly, and the 44 paid templates
            check out through Dodo Payments for $8 each.
          </p>
        </div>
      </section>
    </div>
  );
}
