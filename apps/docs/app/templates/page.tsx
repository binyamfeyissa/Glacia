import { TEMPLATES } from "../../data/templates";
import { TemplatesCatalog } from "../../components/templates-catalog";

export default function TemplatesPage() {
  const total = TEMPLATES.length;
  const free = TEMPLATES.filter((t) => t.kind === "Free").length;
  const paid = total - free;
  const web = TEMPLATES.filter((t) => t.platform === "Web").length;
  const mobile = total - web;
  const paidPrice = TEMPLATES.find((t) => t.kind === "Paid")?.price ?? 8;

  return (
    <div className="mkt-page">
      <header className="mkt-intro">
        <p className="mkt-eyebrow">Glacia Marketplace</p>
        <h1 className="mkt-heading">Templates built with Glacia.</h1>
        <p className="mkt-lede">
          Complete, production-ready web and mobile applications assembled from
          the Glacia component ecosystem — the same components documented on
          this site.
        </p>
        <p className="mkt-facts">
          {total} templates · {web} for the web, {mobile} for mobile · {free}{" "}
          free, {paid} paid at ${paidPrice} each
        </p>
      </header>

      <TemplatesCatalog />

      <section className="mkt-buying" aria-labelledby="mkt-buying-title">
        <h2 id="mkt-buying-title">How buying works</h2>
        <dl className="mkt-buying-list">
          <div>
            <dt>How do I get a template after paying?</dt>
            <dd>
              Checkout sends you an email with your order confirmation and a
              private download link. Paid templates are never posted publicly —
              the link in your email is the only copy.
            </dd>
          </div>
          <div>
            <dt>What can I build with a template?</dt>
            <dd>
              Unlimited personal and commercial projects of your own. The one
              rule: do not redistribute or resell the template itself.
            </dd>
          </div>
          <div>
            <dt>Can I buy a template now?</dt>
            <dd>
              Yes — the {free} free templates download directly, and the {paid}{" "}
              paid templates check out through Dodo Payments for ${paidPrice}{" "}
              each.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
