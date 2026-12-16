import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { existsSync } from "fs";
import path from "path";

import { ComponentPreview } from "../../../../../components/component-preview";
import { ButtonPropsDemo, ComponentDemo } from "../../../../../components/demos";
import { DevicePreview } from "../../../../../components/device-preview";
import { PlatformPage } from "../../../../../components/platform-page";
import { CopyBlock } from "../../../../../components/copy-block";
import { COMPONENTS_DATA } from "../../../../../data/components-data";
import { NATIVE_COMPONENTS } from "../../../../../data/platform-components";
import { PLATFORMS, PLATFORM_ORDER, isPlatform } from "../../../../../data/platforms";
import { pageMetadata } from "../../../../../lib/seo";
import { BreadcrumbStructuredData } from "../../../../../components/structured-data";


const BUTTON_PROPS_CODE = `import { Button } from "glacia";

export default function ButtonProps() {
  return (
    <>
      <Button size="lg">Clear</Button>
      <Button size="lg" material="tinted" style={{ background: "#2563eb", color: "#fff" }}>Save</Button>
      <Button size="lg" tint={0.5}>0.5</Button>
      <Button size="xl" material="tinted" style={{ background: "#059669", color: "#fff" }}>xl</Button>
      <Button size="lg" pull={false}>Stays put</Button>
    </>
  );
}`;

export function generateStaticParams() {
  return PLATFORM_ORDER.flatMap((platform) =>
    (platform === "web" ? COMPONENTS_DATA.map((c) => c.slug) : NATIVE_COMPONENTS.map((c) => c.slug)).map(
      (slug) => ({ platform, slug }),
    ),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ platform: string; slug: string }>;
}): Promise<Metadata> {
  const { platform, slug } = await params;
  if (!isPlatform(platform)) return { title: "Not found" };

  const path = `/platform/${platform}/components/${slug}`;

  if (platform === "web") {
    const component = COMPONENTS_DATA.find((c) => c.slug === slug);
    if (!component) return { title: "Not found" };
    return pageMetadata({
      title: `${component.name} — React Liquid Glass component`,
      description: component.description,
      path,
    });
  }

  const component = NATIVE_COMPONENTS.find((c) => c.slug === slug);
  if (!component) return { title: "Not found" };
  return pageMetadata({
    title: `${component.name} — React Native Liquid Glass component`,
    description: component.description,
    path,
  });
}

/** Screen recording for a native component, when one was filmed on a real phone. */
function componentVideoSrc(slug: string): string | undefined {
  const p = path.join(process.cwd(), "public", "component-videos", `${slug}.mp4`);
  return existsSync(p) ? `/component-videos/${slug}.mp4` : undefined;
}

export default async function PlatformComponentPage({
  params,
}: {
  params: Promise<{ platform: string; slug: string }>;
}) {
  const { platform, slug } = await params;
  if (!isPlatform(platform)) notFound();
  const meta = PLATFORMS[platform];

  if (platform === "web") {
    const component = COMPONENTS_DATA.find((c) => c.slug === slug);
    if (!component) notFound();

    const related = COMPONENTS_DATA.filter(
      (item) => item.category === component.category && item.slug !== component.slug,
    ).slice(0, 4);
    const idx = COMPONENTS_DATA.findIndex((c) => c.slug === slug);
    const prevC = COMPONENTS_DATA[idx - 1];
    const nextC = COMPONENTS_DATA[idx + 1];
    const srcFile = path.join(process.cwd(), "..", "..", "packages", "core", "src", `${slug}.tsx`);
    const sourceHref = existsSync(srcFile)
      ? `https://github.com/binyamfeyissa/glacia/blob/main/packages/core/src/${slug}.tsx`
      : "https://github.com/binyamfeyissa/glacia/tree/main/packages/core/src";

    return (
      <PlatformPage
        platform={platform}
        current="components"
        activeComponent={slug}
        title={component.name}
        kicker={`Components · ${component.category} · ${meta.pkg}`}
        description={component.description}
        sourceHref={sourceHref}
        markdownHref={`/md/web/${component.slug}`}
        prev={prevC ? { href: `/platform/web/components/${prevC.slug}`, label: prevC.name } : undefined}
        next={nextC ? { href: `/platform/web/components/${nextC.slug}`, label: nextC.name } : undefined}
        latest={{ badge: "Updated", version: "v0.9.0", summary: "Part of the 100-component web set in glacia 0.9.0." }}
        toc={[
          { id: "installation", label: "Installation" },
          { id: "usage", label: "Usage" },
          { id: "examples", label: "Examples" },
          { id: "api-reference", label: "API reference" },
          { id: "accessibility", label: "Accessibility" },
          { id: "platform-notes", label: "Platform notes" },
        ]}
      >
        <BreadcrumbStructuredData
          items={[
            { name: "Home", path: "/" },
            { name: "Web", path: "/platform/web" },
            { name: "Components", path: "/platform/web/components" },
            { name: component.name, path: `/platform/web/components/${component.slug}` },
          ]}
        />
        <ComponentPreview name={component.name} slug={component.slug} code={component.codeSnippet}>
          <ComponentDemo slug={component.slug} />
        </ComponentPreview>

        <div className="rd-usefor">
          <div><h3>Use it for</h3><ul>
            <li className="yes">✓<span>{component.description}</span></li>
            <li className="yes">✓<span>Surfaces over imagery or colour, where the bend shows.</span></li>
          </ul></div>
          <div><h3>Not for</h3><ul>
            <li>—<span>Every control in a dense form. Keep the glass for the action that matters.</span></li>
            <li>—<span>Long text on glass. Put reading content on a solid surface.</span></li>
          </ul></div>
        </div>

        <section className="docs-section">
          <h2 className="docs-section-title" id="usage">Usage</h2>
          <CopyBlock code={component.codeSnippet} language="tsx" label="tsx" />
        </section>

        <section className="docs-section">
          <h2 className="docs-section-title" id="examples">Examples</h2>
          {component.slug === "button" ? (<>
            <p className="docs-section-desc">Every prop, side by side. Hold a button and pull it towards its neighbour.</p>
            <ComponentPreview name="Button props" slug="button" fileName="glass-button-props.tsx" showInstallation={false} code={BUTTON_PROPS_CODE}>
              <ButtonPropsDemo />
            </ComponentPreview>
          </>) : (
            <p className="docs-section-desc">The preview above is live. Switch the stage to the image backdrop to see {component.name} over photography, and open the Code tab for the exact snippet.</p>
          )}
        </section>

        {component.props.length > 0 && (
          <section className="docs-section">
            <div className="docs-section-head">
              <div>
                <h2 className="docs-section-title" id="api-reference">API reference</h2>
                <p className="docs-section-desc">
                  Props accepted by <code>{component.name}</code> in <code>{meta.pkg}</code>.
                </p>
              </div>
            </div>
            <div className="props-wrap">
              <table className="props-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {component.props.map((prop) => (
                    <tr key={prop.name}>
                      <td className="prop-name">{prop.name}</td>
                      <td className="prop-type">{prop.type}</td>
                      <td className="prop-default">{prop.default || "—"}</td>
                      <td>{prop.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="docs-section">
          <h2 className="docs-section-title" id="accessibility">Accessibility</h2>
          <p className="docs-section-desc">Keyboard focus stays visible, touch targets keep their size, and glass never carries meaning by colour alone. Label icon-only controls with <code>aria-label</code>, and check contrast over your own backdrop — glass borrows the colours behind it.</p>
        </section>

        <section className="docs-section">
          <div className="docs-section-head">
            <div>
              <h2 className="docs-section-title" id="platform-notes">Platform notes</h2>
            </div>
          </div>
          <dl className="platform-facts">
            <div>
              <dt>Package</dt>
              <dd>
                <code>{meta.pkg}</code>
              </dd>
            </div>
            <div>
              <dt>React Native</dt>
              <dd>{component.nativeStatus}</dd>
            </div>
            <div>
              <dt>Glass</dt>
              <dd>
                Fitted with the web lens — a displacement map drawn for this element's size and
                radius, with chromatic split and a painted rim.
              </dd>
            </div>
          </dl>
        </section>

        {related.length > 0 && (
          <section className="docs-section">
            <div className="docs-section-head">
              <div>
                <h2 className="docs-section-title" id="related">Related components</h2>
              </div>
            </div>
            <div className="doc-index-grid">
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={`/platform/web/components/${item.slug}`}
                  className="doc-index-card"
                >
                  <span className="doc-index-title">{item.name}</span>
                  <span className="doc-index-desc">{item.description}</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </PlatformPage>
    );
  }

  // Mobile
  const component = NATIVE_COMPONENTS.find((c) => c.slug === slug);
  if (!component) notFound();

  const related = NATIVE_COMPONENTS.filter(
    (item) => item.category === component.category && item.slug !== component.slug,
  ).slice(0, 4);
  const idx = NATIVE_COMPONENTS.findIndex((c) => c.slug === slug);
  const prevC = NATIVE_COMPONENTS[idx - 1];
  const nextC = NATIVE_COMPONENTS[idx + 1];
  const pascal = component.name.replace(/[^A-Za-z0-9]/g, "");
  const srcFile = path.join(process.cwd(), "..", "..", "packages", "native", "src", `${pascal}.tsx`);
  const sourceHref = existsSync(srcFile)
    ? `https://github.com/binyamfeyissa/glacia/blob/main/packages/native/src/${pascal}.tsx`
    : "https://github.com/binyamfeyissa/glacia/tree/main/packages/native/src";

  return (
    <PlatformPage
      platform={platform}
      current="components"
      activeComponent={slug}
      title={component.name}
      kicker={`Components · ${component.category} · ${meta.pkg}`}
      description={component.description}
      sourceHref={sourceHref}
      markdownHref={`/md/mobile/${component.slug}`}
      prev={prevC ? { href: `/platform/mobile/components/${prevC.slug}`, label: prevC.name } : undefined}
      next={nextC ? { href: `/platform/mobile/components/${nextC.slug}`, label: nextC.name } : undefined}
      latest={{ badge: "Updated", version: "v0.7.0", summary: "Part of the 47-component native set in glacia-native 0.7.0." }}
      toc={[
        { id: "installation", label: "Installation" },
        { id: "usage", label: "Usage" },
        { id: "examples", label: "Examples" },
        { id: "api-reference", label: "API reference" },
        { id: "accessibility", label: "Accessibility" },
        { id: "platform-notes", label: "Platform notes" },
      ]}
    >
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "Mobile", path: "/platform/mobile" },
          { name: "Components", path: "/platform/mobile/components" },
          { name: component.name, path: `/platform/mobile/components/${component.slug}` },
        ]}
      />
      <ComponentPreview name={component.name} slug={component.slug} code={component.codeSnippet} pkg="glacia-native">
        <DevicePreview name={component.name} videoSrc={componentVideoSrc(component.slug)} />
      </ComponentPreview>

        <div className="rd-usefor">
          <div><h3>Use it for</h3><ul>
            <li className="yes">✓<span>{component.description}</span></li>
            <li className="yes">✓<span>Surfaces over imagery or colour, where the bend shows.</span></li>
          </ul></div>
          <div><h3>Not for</h3><ul>
            <li>—<span>Every control in a dense form. Keep the glass for the action that matters.</span></li>
            <li>—<span>Long text on glass. Put reading content on a solid surface.</span></li>
          </ul></div>
        </div>

      <section className="docs-section">
        <div className="docs-section-head">
          <div>
            <h2 className="docs-section-title" id="usage">Usage</h2>
          </div>
        </div>
        <CopyBlock code={component.codeSnippet} language="tsx" label="tsx" />
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title" id="examples">Examples</h2>
        <p className="docs-section-desc">The recording above is this component on a real phone. The same props drive the web version where one exists.</p>
      </section>

      {component.props.length > 0 && (
        <section className="docs-section">
          <div className="docs-section-head">
            <div>
              <h2 className="docs-section-title" id="api-reference">API reference</h2>
              <p className="docs-section-desc">
                Props accepted by <code>{component.name}</code> in <code>{meta.pkg}</code>.
              </p>
            </div>
          </div>
          <div className="props-wrap">
            <table className="props-table">
              <thead>
                <tr>
                  <th>Prop</th>
                  <th>Type</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {component.props.map((prop) => (
                  <tr key={prop.name}>
                    <td className="prop-name">{prop.name}</td>
                    <td className="prop-type">{prop.type}</td>
                    <td className="prop-default">{prop.default || "—"}</td>
                    <td>{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="docs-section">
        <h2 className="docs-section-title" id="accessibility">Accessibility</h2>
        <p className="docs-section-desc">Give every control an <code>accessibilityLabel</code>, keep touch targets at least 44pt, and check contrast over your own backdrop — glass borrows the colours behind it.</p>
      </section>

      <section className="docs-section">
        <div className="docs-section-head">
          <div>
            <h2 className="docs-section-title" id="platform-notes">Platform notes</h2>
          </div>
        </div>
        <dl className="platform-facts">
          <div>
            <dt>Glass</dt>
            <dd>{component.glass}</dd>
          </div>
          <div>
            <dt>Package</dt>
            <dd>
              <code>{meta.pkg}</code>
            </dd>
          </div>
        </dl>
      </section>

      {related.length > 0 && (
        <section className="docs-section">
          <div className="docs-section-head">
            <div>
              <h2 className="docs-section-title" id="related">Related components</h2>
            </div>
          </div>
          <div className="doc-index-grid">
            {related.map((item) => (
              <a
                key={item.slug}
                href={`/platform/mobile/components/${item.slug}`}
                className="doc-index-card"
              >
                <span className="doc-index-title">{item.name}</span>
                <span className="doc-index-desc">{item.description}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </PlatformPage>
  );
}
