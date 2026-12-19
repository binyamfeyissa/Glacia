<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Liquid Glass components for React and React Native.</strong><br>
  <strong>100 web + 47 React Native components</strong> with real optical refraction — on the web, on older iPhones, and on Android, not only on the newest devices.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/glacia"><img src="https://img.shields.io/npm/v/glacia.svg?label=glacia&color=0284c7" alt="glacia npm version"></a>
  <a href="https://www.npmjs.com/package/glacia-native"><img src="https://img.shields.io/npm/v/glacia-native.svg?label=glacia-native&color=6366f1" alt="glacia-native npm version"></a>
  <a href="https://www.npmjs.com/package/glacia-tokens"><img src="https://img.shields.io/npm/v/glacia-tokens.svg?label=glacia-tokens&color=059669" alt="glacia-tokens npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT%20%2B%20brand%20terms-blue.svg" alt="License: MIT with brand terms"></a>
  <a href="https://github.com/binyamfeyissa/glacia/stargazers"><img src="https://img.shields.io/github/stars/binyamfeyissa/glacia?style=social" alt="GitHub stars"></a>
  <a href="https://glacia.binyamfeyissa.dev"><img src="https://img.shields.io/badge/Docs-glacia.binyamfeyissa.dev-black.svg" alt="Documentation"></a>
</p>

<p align="center">
  <strong><a href="https://glacia.binyamfeyissa.dev">Live demo</a> · <code>npm install glacia</code> · <code>npx expo install glacia-native</code></strong><br>
  If Glacia saves you building glass from scratch, <a href="https://github.com/binyamfeyissa/glacia">star the repo ⭐</a> — it is how other developers find it.
</p>

<p align="center">
  🇺🇸 <a href="README.md">English</a> ·
  🇨🇳 <a href="README.zh-CN.md">简体中文</a> ·
  🇪🇸 <a href="README.es.md">Español</a> ·
  🇧🇷 <a href="README.pt-BR.md">Português (Brasil)</a> ·
  🇮🇳 <a href="README.hi.md">हिन्दी</a> ·
  🇯🇵 <a href="README.ja.md">日本語</a> ·
  🇩🇪 <a href="README.de.md">Deutsch</a> ·
  🇫🇷 <a href="README.fr.md">Français</a> ·
  🇮🇩 <a href="README.id.md">Bahasa Indonesia</a> ·
  🇰🇷 <a href="README.ko.md">한국어</a> ·
  🇷🇺 <a href="README.ru.md">Русский</a>
</p>

<p align="center">
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Glacia Liquid Glass components in action" width="960" /></a>
</p>

---

### [Documentation & live demos](https://glacia.binyamfeyissa.dev) | [Web components](https://glacia.binyamfeyissa.dev/platform/web/components) | [React Native components](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Templates](https://glacia.binyamfeyissa.dev/templates)

---

> **Not affiliated with Apple Inc.** Liquid Glass is Apple's design material, introduced with iOS 26. Glacia is an independent, open-source implementation of that material for the web and for React Native.

## Why Glacia?

Most "glassmorphism" libraries are just a flat `backdrop-filter: blur(12px)`. Glacia bends light:

- **True optical refraction.** Content scrolling under a glass surface visibly bends and distorts along its rounded edges, the way it does through real glass — with specular rim light and subtle chromatic dispersion. On the web, every browser — desktop Chrome included — uses the same snapshot + WebGL2 engine.
- **One design language, every platform.** The same components, geometry, and tokens on React (web) and React Native (iOS and Android).
- **Not locked to the newest iPhone.** On iOS 26+ Glacia uses Apple's real native glass. On earlier iOS versions it renders refraction from a capture of the views behind the surface. On Android 13+ it uses AGSL shader refraction; below that it degrades gracefully to blur and tint.
- **Batteries included.** 100 web components, 47 React Native components, design tokens, and 47 ready-made templates built entirely from Glacia components.

## What's inside

| Package | What it is |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 Liquid Glass components for React on the web |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 Liquid Glass components for React Native and Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Shared design tokens: blur, refraction, radii, springs, colors |

Plus [47 templates](https://glacia.binyamfeyissa.dev/templates) — dashboards, storefronts, banking, chat, fitness, travel, and more, for web and mobile. Three are free; the rest are $8 each.

## Install

### Web (React)

```bash
npm install glacia
```

Import the stylesheet once in your root layout, then use the components:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Liquid Glass Surface</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Watch the background bend and refract along this card's edges.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">Confirm Action</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native & Expo

```bash
npx expo install glacia-native
```

Wrap your app in `GlassProvider` with your backdrop as its child, then use the components:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* your backdrop (photo, gradient, or app content) */}
      <SegmentedControl segments={["Day", "Week", "Month"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="Refraction" />
      <Button accessibilityLabel="Continue" onPress={() => {}}>Continue</Button>
    </GlassProvider>
  );
}
```

## How the glass works

| Platform | Rendering |
| :--- | :--- |
| All browsers (Chrome, Safari, Firefox, mobile) | Snapshot + WebGL2: what lies behind the glass is pictured, then bent. Desktop Chrome included — one engine, no routing |
| Browsers without WebGL2 | CSS frost fallback, same layout, no blank boxes |
| iOS 26+ | Apple's real native `UIGlassEffect` |
| iOS 16.4–25 | Refraction, dispersion, frost, and lit border rendered from a capture of the views behind |
| Android 13+ | AGSL shader refraction over a live backdrop |
| Android below 13, Expo Go | Graceful blur-to-tint fallback, same geometry |

Every platform keeps the same layout, typography, and contrast — no jumps, no crashes, no blank surfaces. Snapshot limits: iframes, cross-origin images, some shadows and pseudo-elements may be missing or approximate in the pictured backdrop, and an animated backdrop needs `live` on `Card` so it repaints every frame.

Four dials edit the web glass — Bend 0.45, Dispersion 0.40, Frost 1px and Rim 0.13 by default. Set them for a subtree with `GlassProvider`, for the page with `setGlassDials`, in CSS with `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (in px) and `--gl-rim-shine`, or on one component with its `dials` prop (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Documentation

Everything is documented with live demos at **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)**:

- [Web components](https://glacia.binyamfeyissa.dev/platform/web/components) — all 100, with live previews and code
- [React Native components](https://glacia.binyamfeyissa.dev/platform/mobile/components) — all 47, recorded on a real phone
- [Templates](https://glacia.binyamfeyissa.dev/templates) — 47 complete apps built from Glacia pieces
- [Getting started](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

The website is available in English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어, and Русский — it picks your language automatically, and you can switch any time from the header.

## Development

```bash
pnpm install
pnpm build
pnpm test
```

## Attribution

Glacia is created and maintained by **[Binyam Feyissa](https://github.com/binyamfeyissa)**. The native engine builds on the work of the open-source community, including [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view), and [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## License

Glacia is open source under the [MIT License with Anti-Plagiarism & Brand Protection Terms](LICENSE).

You may use Glacia components and packages freely in your own personal, commercial, and open-source applications. You may not re-host, re-brand, or redistribute this repository or its component registry as a competing standalone UI library, and you may not claim original authorship. "Glacia" and its logo are trademarks of Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
