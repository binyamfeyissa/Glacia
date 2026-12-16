import { COMPONENTS_DATA } from "../../../../data/components-data";
import { NATIVE_COMPONENTS } from "../../../../data/platform-components";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    ...COMPONENTS_DATA.map((c) => ({ platform: "web", slug: c.slug })),
    ...NATIVE_COMPONENTS.map((c) => ({ platform: "mobile", slug: c.slug })),
  ];
}

export async function GET(_req: Request, { params }: { params: Promise<{ platform: string; slug: string }> }) {
  const { platform, slug } = await params;
  const list = platform === "web" ? COMPONENTS_DATA : NATIVE_COMPONENTS;
  const c = list.find((x) => x.slug === slug);
  if (!c) return new Response("Not found", { status: 404 });
  const pkg = platform === "web" ? "glacia" : "glacia-native";
  const props = c.props.length
    ? `\n## API reference\n\n| Prop | Type | Default | Description |\n| --- | --- | --- | --- |\n${c.props.map((p) => `| ${p.name} | \`${p.type}\` | ${p.default || "—"} | ${p.description} |`).join("\n")}\n`
    : "";
  const md = `# ${c.name}\n\n${c.description}\n\n## Installation\n\n\`\`\`bash\nnpm install ${pkg}\n\`\`\`\n\n## Usage\n\n\`\`\`tsx\n${c.codeSnippet}\n\`\`\`\n${props}\n---\nGlacia — Liquid Glass for web, Android, iOS, and beyond. https://glacia.binyamfeyissa.dev/platform/${platform}/components/${slug}\n`;
  return new Response(md, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
