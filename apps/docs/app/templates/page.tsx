import { ExpoMark, NextjsMark, ReactMark, ReactNativeMark } from "../../components/brand-marks";

import { TEMPLATES, thumbnailPath } from "../../data/templates";

function StackMarks({ platform }: { platform: "Web" | "Mobile" }) {
  const marks =
    platform === "Web"
      ? [
          { label: "Next.js", Mark: NextjsMark },
          { label: "React", Mark: ReactMark },
        ]
      : [
          { label: "React Native", Mark: ReactNativeMark },
          { label: "Expo", Mark: ExpoMark },
        ];
  return (
    <div className="tpl-stack">
      {marks.map(({ label, Mark }) => (
        <button
          key={label}
          type="button"
          className="tpl-stack-mark"
          title={label}
          aria-label={`Built with ${label}`}
        >
          <Mark size={18} />
        </button>
      ))}
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <div className="templates-page">
      <section className="templates-hero">
        <div className="templates-hero-inner">
          <h1 className="templates-title">Full apps, built with Glacia.</h1>
          <p className="templates-subtitle">
            Every template is a real, runnable app assembled from the same Glacia components
            documented on this site — no mockups, no placeholder screens. Three templates are
            free, and the full catalogue — 22 web and 22 mobile templates — is $8 each.
          </p>
        </div>
      </section>

      <section className="tpl-list" aria-label="Template catalogue">
        {TEMPLATES.map((template) => {
          const isPaid = template.kind === "Paid";
          const price = isPaid ? `$${template.price}` : "Free";
          const primaryHref = isPaid
            ? (template.checkoutUrl ?? `/templates/${template.id}`)
            : `/templates/${template.id}`;
          return (
            <article key={template.id} className="tpl-entry">
              <div className="tpl-entry-text">
                <p className="tpl-eyebrow">Template</p>
                <h2 className="tpl-name">{template.name}</h2>
                <p className="tpl-desc">{template.description}</p>
                <p className="tpl-meta">
                  {template.platform} · {template.screens} · {price}
                </p>
                <div className="tpl-actions">
                  {isPaid ? (
                    <a
                      className="btn btn-primary"
                      href={primaryHref}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Buy — ${template.price}
                    </a>
                  ) : (
                    <a className="btn btn-primary" href={primaryHref}>
                      Get it free
                    </a>
                  )}
                  <a className="btn btn-glass" href={`/templates/${template.id}`}>
                    View template
                  </a>
                </div>
                <StackMarks platform={template.platform} />
              </div>
              <a
                className="tpl-media"
                href={`/templates/${template.id}`}
                aria-label={`View ${template.name}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="tpl-thumb"
                  src={thumbnailPath(template)}
                  alt={`${template.name} preview`}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </article>
          );
        })}
      </section>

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
          <h4>When does the store open?</h4>
          <p>
            At the Glacia launch, with the three free templates ready to download and the
            full paid catalogue — 22 web and 22 mobile templates — on sale.
          </p>
        </div>
      </section>
    </div>
  );
}
