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
    <div className="frame"><div style={{ padding: "72px 48px 110px" }}>
      <header>
        <p className="rd-eyebrow">Templates</p>
        <h1 className="rd-h-display" style={{ fontSize: "clamp(44px,6vw,76px)", margin: "16px 0 0" }}>Templates built with Glacia. <span className="rd-grey">Complete apps, ready to ship.</span></h1>
        <p className="rd-lead" style={{ maxWidth: 680, marginTop: 22 }}>
          Complete, production-ready web and mobile applications assembled from
          the Glacia component ecosystem — the same components documented on
          this site.
        </p>
        <p style={{ color: "var(--muted-foreground)", fontSize: 14, margin: "18px 0 44px" }}>
          {total} templates · {web} for the web, {mobile} for mobile · {free}{" "}
          free, {paid} paid at ${paidPrice} each
        </p>
      </header>

      <TemplatesCatalog />

      <section aria-labelledby="mkt-buying-title" style={{ marginTop: 72, maxWidth: 760 }}>
        <h2 id="mkt-buying-title" className="rd-h-display" style={{ fontSize: 34 }}>How buying works</h2>
        <dl className="platform-facts" style={{ marginTop: 24 }}>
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
    </div></div>
  );
}