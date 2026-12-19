// Builds the Glacia registry from the real component source.
//
// Every registry item ships the component's actual source code (not a re-export
// stub), so `npx glacia add <component>` copies working, editable code into the
// user's project. Internal helpers and styles stay in the `glacia` package and
// are imported from there.

import fs from "node:fs";
import path from "node:path";

// Registry dependency URLs. Relative to the registry root so the CLI can
// resolve them against whichever host actually serves the registry.
const BASE_URL = "/r";
const HOMEPAGE = "https://glacia.binyamfeyissa.dev";
// Pin items to the current package version so the registry never goes stale.
const VERSION = JSON.parse(fs.readFileSync(path.resolve("packages/core/package.json"), "utf-8")).version;
const DEP = `glacia@^${VERSION}`;

const SRC = path.resolve("packages/core/src");
const registryDir = path.resolve("registry/new-york");
// The published package carries its own copy: the CLI looks for
// `registry/<name>.json` inside the package first, so a stale mirror here would
// ship an old component even though the built registry is correct.
const packageRegistryDir = path.resolve("packages/core/registry");
const docsPublicRDir = path.resolve("apps/docs/public/r");

// Component name -> source file stem. Most match; the rest are listed here.
// Charts, AI primitives and blocks live in subdirectories, so their stems
// carry the folder; everything else resolves to a flat file.
const FILE_OVERRIDES = {
  "admin-dashboard": "blocks/admin-dashboard",
  // Charts
  "line-chart": "charts/line-chart",
  "bar-chart": "charts/bar-chart",
  "area-chart": "charts/area-chart",
  "composed-chart": "charts/composed-chart",
  "pie-chart": "charts/pie-chart",
  "radial-chart": "charts/radial-chart",
  "heatmap-chart": "charts/heatmap-chart",
  "radar-chart": "charts/radar-chart",
  "sankey-chart": "charts/sankey-chart",
  // AI
  "plan": "ai/ai-primitives",
  "shimmer": "ai/ai-primitives",
  // Blocks
  "boarding-pass": "blocks/boarding-pass-block",
  "activity": "blocks/activity-block",
};

const COMPONENTS = [
  // Wave 1
  "glass", "button", "text", "input", "textarea", "label", "card", "badge",
  "avatar", "separator", "skeleton", "spinner", "progress", "switch", "slider",
  "search-field", "checkbox", "radio-group", "select", "tabs",
  "segmented-control", "tab-bar", "accordion", "dialog", "alert-dialog",
  "popover", "dropdown-menu", "menu", "tooltip", "sonner", "table", "sidebar",
  "scroll-area",
  // Wave 2
  "button-group", "toggle", "input-group", "field", "form", "combobox",
  "calendar", "empty", "item", "hover-card", "context-menu", "drawer",
  "sheet", "toast", "breadcrumb", "navigation-menu", "pagination",
  "collapsible", "data-table",
  // Wave 3
  "toggle-group", "input-otp", "command", "carousel", "kbd",
  "code-block", "marker", "menubar", "message", "bubble",
  "attachment", "questionnaire",
  // Wave 4 — Figma-aligned iOS/ipadOS components
  "color-picker", "list", "page-control",
  "popup-button", "stepper", "time-picker", "toolbar",
  // Wave 5 — Charts
  "line-chart", "bar-chart", "area-chart", "composed-chart",
  "pie-chart", "radial-chart", "heatmap-chart",
  "radar-chart", "sankey-chart",
  // Wave 5 — AI conversation primitives
  "plan",
  "shimmer",
  // Wave 5 — Composed blocks
  "boarding-pass", "activity",
  // Wave 5 — 0.6.0 additions
  "icon-button", "banner", "backdrop-switcher", "link-card", "cover-plate",
  "search-trigger", "folder-tree", "file-tile", "dropzone",
  "kanban", "gantt", "uptime-strip",
  "lesson-list-row", "date-block", "timeline",
  "success-state", "ticket-entry",
];

/**
 * Reads a component's source and rewrites its local imports so the copied file
 * works on its own:
 *   ./internal/x   -> glacia/internal/x   (shared helpers, kept in the package)
 *   ./other-comp   -> glacia              (cross-component imports)
 *   ./some-comp.tsx -> glacia
 */
function sourceFor(name) {
  const stem = FILE_OVERRIDES[name] ?? name;
  const file = path.join(SRC, `${stem}.tsx`);
  if (!fs.existsSync(file)) {
    throw new Error(`No source file for registry item "${name}" (looked for ${file})`);
  }
  let code = fs.readFileSync(file, "utf-8");

  // Static and dynamic (lazy) internal imports alike: copied files have no
  // ./internal folder, helpers resolve from the package.
  code = code.replace(/(["'])(\.\.?\/)+internal\/([a-zA-Z0-9-/]+)\1/g, '"glacia/internal/$3"');
  // Sub-directory siblings (charts/scales, ai helpers) are not shipped per item.
  code = code.replace(/from "\.\/(chart|chart-tooltip|chart-legend|chart-dot|chart-brush|chart-background)"/g, 'from "glacia"');
  // Cross-component imports resolve from the package entry point.
  code = code.replace(/from "\.\.?\/([a-z0-9-]+)(\.tsx)?"/g, (match, imported) => {
    if (imported === "internal") return match; // already handled above
    return 'from "glacia"';
  });

  const header =
    `// Glacia — ${name}\n` +
    `// Copied with \`npx glacia add ${name}\`. Edit freely; it is yours.\n` +
    `// Shared helpers come from the \`glacia\` package, which must be installed.\n\n`;

  return header + code;
}

/** CSS the component needs. All Glacia styles live in one stylesheet. */
const STYLES_IMPORT =
  'import "glacia/styles.css";\n';

const registryIndex = [];

fs.mkdirSync(registryDir, { recursive: true });
fs.mkdirSync(docsPublicRDir, { recursive: true });

for (const name of COMPONENTS) {
  const source = STYLES_IMPORT + sourceFor(name);
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    dependencies: [DEP],
    registryDependencies: name === "glass" ? [] : [`${BASE_URL}/glass.json`],
    files: [
      {
        path: `components/ui/${name}.tsx`,
        content: source,
        type: "registry:ui",
      },
    ],
  };
  const jsonStr = JSON.stringify(item, null, 2);
  fs.writeFileSync(path.join(registryDir, `${name}.json`), jsonStr, "utf-8");
  fs.writeFileSync(path.join(docsPublicRDir, `${name}.json`), jsonStr, "utf-8");
  if (fs.existsSync(packageRegistryDir)) {
    fs.writeFileSync(path.join(packageRegistryDir, `${name}.json`), jsonStr, "utf-8");
  }
  registryIndex.push({
    name,
    type: "registry:ui",
    title: name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "),
    description: `Glacia ${name} — Liquid Glass component for React, copied into your project.`,
    dependencies: [DEP],
    registryDependencies: name === "glass" ? [] : [`${BASE_URL}/glass.json`],
    files: [{ path: `components/ui/${name}.tsx`, type: "registry:ui" }],
  });
}

// all.json — a list that names every component
const allItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "all",
  type: "registry:ui",
  dependencies: [DEP],
  registryDependencies: COMPONENTS.map((name) => `${BASE_URL}/${name}.json`),
  files: [],
};
for (const target of [registryDir, docsPublicRDir]) {
  fs.writeFileSync(path.join(target, "all.json"), JSON.stringify(allItem, null, 2), "utf-8");
}
if (fs.existsSync(packageRegistryDir)) {
  fs.writeFileSync(path.join(packageRegistryDir, "all.json"), JSON.stringify(allItem, null, 2), "utf-8");
}

// base.json — the shared stylesheet
const baseItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "base",
  type: "registry:style",
  dependencies: [DEP],
  registryDependencies: [],
  files: [],
};
for (const target of [registryDir, docsPublicRDir]) {
  fs.writeFileSync(path.join(target, "base.json"), JSON.stringify(baseItem, null, 2), "utf-8");
}
if (fs.existsSync(packageRegistryDir)) {
  fs.writeFileSync(path.join(packageRegistryDir, "base.json"), JSON.stringify(baseItem, null, 2), "utf-8");
}

const fullRegistry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "glacia",
  homepage: HOMEPAGE,
  items: [...registryIndex, baseItem, allItem],
};
const fullRegistryJson = JSON.stringify(fullRegistry, null, 2);
fs.writeFileSync(path.resolve("registry/registry.json"), fullRegistryJson, "utf-8");
// shadcn registry directory expects a flat /r/registry.json index next to the
// item files; index.json is kept for existing links (llms.txt, AI agents).
fs.writeFileSync(path.join(docsPublicRDir, "registry.json"), fullRegistryJson, "utf-8");
fs.writeFileSync(path.join(docsPublicRDir, "index.json"), fullRegistryJson, "utf-8");

console.log(`Registry built: ${COMPONENTS.length} components with real source.`);
