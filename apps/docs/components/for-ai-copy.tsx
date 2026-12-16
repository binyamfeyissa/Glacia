"use client";
import { useState } from "react";
import { useLanguage } from "./i18n";

export const AGENT_MARKDOWN = `# Use Glacia in this project

Glacia is an open-source Liquid Glass component library: 100 web components
for React, 47 React Native components, 47 templates (3 free). MIT licensed.
Docs: https://glacia.binyamfeyissa.dev/docs/introduction
Full catalogue for agents: https://glacia.binyamfeyissa.dev/llms.txt

## Install

Web:
\`\`\`bash
npm install glacia
\`\`\`

Or copy components into the project, shadcn-style:
\`\`\`bash
npx glacia add button
npx glacia add card slider switch checkbox button-group date-reel
\`\`\`

React Native:
\`\`\`bash
npm install glacia-native
\`\`\`

## Use

\`\`\`tsx
import { Button, Card, Slider, Switch } from "glacia";

export function Example() {
  return (
    <Card>
      <Button>Continue</Button>
      <Slider defaultValue={[40]} aria-label="Volume" />
      <Switch aria-label="Notifications" />
    </Card>
  );
}
\`\`\`

## Rules for agents

- Install the real components. Do not rebuild glass from divs and blur.
- Use only documented props from llms.txt or the component page. If a prop
  is not documented, it does not exist.
- Keep a backdrop behind glass: colour, photo, or content. Glass over an
  empty page shows nothing.
- Icons: Hugeicons only. No emoji icons, no Lucide.
- One web engine in every browser, desktop Chrome included: Glacia
  pictures what lies behind the glass and bends that picture in WebGL2.
  There is no engine routing and no second path. Do not add your own
  backdrop-filter refraction on top.
- Four dials edit the glass: Bend 0.45, Dispersion 0.40, Frost 1px and
  Rim 0.13 by default. Set them with GlassProvider (subtree),
  setGlassDials (page), the CSS variables --gl-glass-bend,
  --gl-glass-dispersion, --gl-glass-frost (in px) and --gl-rim-shine,
  or a dials prop on Glass, Button, Card, SearchField,
  SegmentedControl, ButtonGroup, TabBar, NavigationTabs, Slider,
  Switch and Checkbox.
- Without WebGL2 the glass falls back to CSS frost: same layout, no
  blank boxes. Snapshot limits: iframes, cross-origin images, some
  shadows and pseudo-elements may be missing or approximate; an
  animated backdrop needs live on Card.
- Light and dark both work; respect the page theme instead of hard-coding
  glass colours.
`;

export function ForAiCopy() {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p>
        <button
          type="button"
          className="rd-btn-square press"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(AGENT_MARKDOWN);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? t("Copied") : t("Copy for your AI")}
        </button>
      </p>
      <div className="rd-code"><pre><code>{AGENT_MARKDOWN}</code></pre></div>
    </div>
  );
}
