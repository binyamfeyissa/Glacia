import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Credits",
  description: "The open-source repositories Glacia references, builds on, and is built with.",
};

type Credit = { name: string; what: string; license: string; href: string };
type Group = { title: string; items: Credit[] };

const GROUPS: Group[] = [
  {
    title: "Glass engines and components we build on",
    items: [
      { name: "Liquid Glass — bilalgursen", what: "Snapshot + WebGL2 web glass engine and component implementations", license: "MIT", href: "https://github.com/bilalgursen/liquid-glass" },
      { name: "EvilCharts", what: "Web chart components, ported 100%", license: "MIT", href: "https://evilcharts.com" },
      { name: "Glisse", what: "Web glass research and derived code", license: "MIT", href: "https://github.com/0kzh/glisse" },
      { name: "@callstack/liquid-glass", what: "Native iOS 26 Liquid Glass material", license: "MIT", href: "https://github.com/callstack/liquid-glass" },
      { name: "expo-liquid-glass-ui", what: "Native glass engine lineage for iOS and Android", license: "MIT", href: "https://github.com/capthndsme/expo-liquid-glass-ui" },
      { name: "expo-liquid-glass-view", what: "iOS Metal glass renderer lineage", license: "MIT", href: "https://github.com/rit3zh/expo-liquid-glass-view" },
      { name: "react-native-liquid-glassmorphism", what: "Android AGSL refraction engine", license: "MIT", href: "https://github.com/himanshu-lal4/react-native-liquid-glassmorphism" },
      { name: "AndroidLiquidGlass", what: "Shader models referenced by the native engine", license: "Apache-2.0", href: "https://github.com/Kyant0/AndroidLiquidGlass" },
    ],
  },
  {
    title: "Design system and method",
    items: [
      { name: "shadcn/ui", what: "Website component patterns and registry style", license: "MIT", href: "https://github.com/shadcn-ui/ui" },
      { name: "Radix UI", what: "Accessible component primitives", license: "MIT", href: "https://github.com/radix-ui/primitives" },
      { name: "Hugeicons", what: "Every icon in Glacia and on this site", license: "MIT", href: "https://github.com/hugeicons/hugeicons" },
      { name: "unslop", what: "Design audit method by Damir Sokolovsky, used on the website and templates", license: "CC BY 4.0", href: "https://github.com/heydamir/unslop" },
      { name: "Geist", what: "Interface and mono typefaces", license: "OFL-1.1", href: "https://github.com/vercel/geist-font" },
      { name: "Cal Sans", what: "Display typeface", license: "OFL-1.1", href: "https://github.com/calcom/font" },
    ],
  },
  {
    title: "Built with",
    items: [
      { name: "React", what: "Web component runtime", license: "MIT", href: "https://github.com/react/react" },
      { name: "React Native", what: "Native component runtime", license: "MIT", href: "https://github.com/react/react-native" },
      { name: "Next.js", what: "This website", license: "MIT", href: "https://github.com/vercel/next.js" },
      { name: "Expo", what: "Native modules and tooling", license: "MIT", href: "https://github.com/expo/expo" },
      { name: "Tailwind CSS", what: "Website styling", license: "MIT", href: "https://github.com/tailwindlabs/tailwindcss" },
      { name: "Recharts", what: "Chart rendering under EvilCharts", license: "MIT", href: "https://github.com/recharts/recharts" },
      { name: "Motion", what: "Chart and interface animation", license: "MIT", href: "https://github.com/motiondivision/motion" },
      { name: "React Native Reanimated", what: "Native animation", license: "MIT", href: "https://github.com/software-mansion/react-native-reanimated" },
      { name: "React Native Gesture Handler", what: "Native gestures", license: "MIT", href: "https://github.com/software-mansion/react-native-gesture-handler" },
      { name: "React Native SVG", what: "Native vector rendering", license: "MIT", href: "https://github.com/software-mansion/react-native-svg" },
      { name: "React Native Blur", what: "Native blur fallback", license: "MIT", href: "https://github.com/react-native-community/react-native-blur" },
      { name: "class-variance-authority", what: "Website component variants", license: "Apache-2.0", href: "https://github.com/joe-bell/cva" },
    ],
  },
];

export default function CreditsPage() {
  return (
    <div className="guides-page credits-page">
      <header className="guides-head">
        <h1 className="block-title">Credits</h1>
        <p className="block-desc">
          {"Glacia stands on open-source work. These are the repositories we reference, build on, and build with. Thank you to every author."}
        </p>
      </header>
      {GROUPS.map((group) => (
        <section key={group.title} className="credits-group">
          <h2>{group.title}</h2>
          <ul className="credits-list">
            {group.items.map((item) => (
              <li key={item.name}>
                <a href={item.href} target="_blank" rel="noreferrer" className="credits-row">
                  <span className="credits-name">{item.name}</span>
                  <span className="credits-what">{item.what}</span>
                  <span className="credits-license">{item.license}</span>
                  <span className="credits-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="credits-note">
        {"Full license notices ship with the packages in their NOTICE files. Glacia itself is MIT licensed."}
      </p>
    </div>
  );
}
