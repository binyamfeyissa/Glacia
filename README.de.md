# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia-Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Liquid-Glass-Komponenten für React und React Native.</strong><br>
  Echte optische Brechung, spiegelnde Randbeleuchtung und Tiefe — im Web, auf älteren iPhones und auf Android, nicht nur auf den neuesten Geräten.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/glacia"><img src="https://img.shields.io/npm/v/glacia.svg?label=glacia&color=0284c7" alt="glacia npm-Version"></a>
  <a href="https://www.npmjs.com/package/glacia-native"><img src="https://img.shields.io/npm/v/glacia-native.svg?label=glacia-native&color=6366f1" alt="glacia-native npm-Version"></a>
  <a href="https://www.npmjs.com/package/glacia-tokens"><img src="https://img.shields.io/npm/v/glacia-tokens.svg?label=glacia-tokens&color=059669" alt="glacia-tokens npm-Version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="Lizenz: MIT"></a>
  <a href="https://glacia.binyamfeyissa.dev"><img src="https://img.shields.io/badge/Docs-glacia.binyamfeyissa.dev-black.svg" alt="Dokumentation"></a>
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Glacia Liquid-Glass-Komponenten in Aktion" width="960" /></a>
</p>

---

### [Dokumentation & Live-Demos](https://glacia.binyamfeyissa.dev) | [Web-Komponenten](https://glacia.binyamfeyissa.dev/platform/web/components) | [React-Native-Komponenten](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Vorlagen](https://glacia.binyamfeyissa.dev/templates)

---

> **Nicht mit Apple Inc. verbunden.** Liquid Glass ist Apples Designmaterial, das mit iOS 26 eingeführt wurde. Glacia ist eine unabhängige Open-Source-Implementierung dieses Materials für das Web und für React Native.

## Warum Glacia?

Die meisten „Glassmorphism“-Bibliotheken sind nur ein flaches `backdrop-filter: blur(12px)`. Glacia bricht Licht:

- **Echte optische Brechung.** Inhalte, die unter einer Glasoberfläche scrollen, biegen und verzerren sich sichtbar entlang ihrer abgerundeten Kanten, so wie durch echtes Glas — mit spiegelnder Randbeleuchtung und subtiler chromatischer Dispersion. Im Web nutzt jeder Browser — Desktop-Chrome eingeschlossen — dieselbe Snapshot-+WebGL2-Engine.
- **Eine Designsprache, jede Plattform.** Dieselben Komponenten, dieselbe Geometrie und dieselben Tokens in React (Web) und React Native (iOS und Android).
- **Nicht an das neueste iPhone gebunden.** Auf iOS 26+ nutzt Glacia Apples echtes natives Glas. Auf früheren iOS-Versionen rendert es die Brechung aus einer Aufnahme der Ansichten hinter der Oberfläche. Auf Android 13+ nutzt es AGSL-Shader-Brechung; darunter geht es elegant zu Unschärfe und Tönung über.
- **Alles inklusive.** 100 Web-Komponenten, 47 React-Native-Komponenten, Design-Tokens und 47 fertige Vorlagen, die vollständig aus Glacia-Komponenten gebaut sind.

## Was enthalten ist

| Paket | Was es ist |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 Liquid-Glass-Komponenten für React im Web |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 Liquid-Glass-Komponenten für React Native und Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Gemeinsame Design-Tokens: Unschärfe, Brechung, Radien, Federn, Farben |

Dazu [47 Vorlagen](https://glacia.binyamfeyissa.dev/templates) — Dashboards, Storefronts, Banking, Chat, Fitness, Reisen und mehr, für Web und Mobilgeräte. Drei sind kostenlos; die übrigen kosten jeweils $8.

## Installation

### Web (React)

```bash
npm install glacia
```

Importieren Sie das Stylesheet einmal in Ihrem Root-Layout und verwenden Sie dann die Komponenten:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Liquid-Glass-Oberfläche</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Sehen Sie zu, wie sich der Hintergrund entlang der Kanten dieser Karte biegt und bricht.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">Aktion bestätigen</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native & Expo

```bash
npx expo install glacia-native
```

Umschließen Sie Ihre App mit `GlassProvider`, mit Ihrem Hintergrund als dessen Kind, und verwenden Sie dann die Komponenten:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* Ihr Hintergrund (Foto, Farbverlauf oder App-Inhalt) */}
      <SegmentedControl segments={["Tag", "Woche", "Monat"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="Brechung" />
      <Button accessibilityLabel="Weiter" onPress={() => {}}>Weiter</Button>
    </GlassProvider>
  );
}
```

## Wie das Glas funktioniert

| Plattform | Darstellung |
| :--- | :--- |
| Alle Browser (Chrome, Safari, Firefox, mobil) | Snapshot + WebGL2: Was hinter dem Glas liegt, wird abgebildet und dann gebogen. Desktop-Chrome eingeschlossen — eine Engine, kein Routing |
| Browser ohne WebGL2 | CSS-Mattierung als Fallback, gleiches Layout, keine leeren Boxen |
| iOS 26+ | Apples echtes natives `UIGlassEffect` |
| iOS 16.4–25 | Brechung, Dispersion, Mattierung und beleuchteter Rand, gerendert aus einer Aufnahme der Ansichten dahinter |
| Android 13+ | AGSL-Shader-Brechung über einem Live-Hintergrund |
| Android unter 13, Expo Go | Eleganter Übergang von Unschärfe zu Tönung, gleiche Geometrie |

Jede Plattform behält dasselbe Layout, dieselbe Typografie und denselben Kontrast — keine Sprünge, keine Abstürze, keine leeren Oberflächen. Grenzen des Snapshots: iframes, Bilder von fremden Origins, manche Schatten und Pseudo-Elemente können im abgebildeten Hintergrund fehlen oder nur annähernd sein, und ein animierter Hintergrund braucht `live` auf `Card`, damit er jeden Frame neu gezeichnet wird.

Vier Regler stellen das Web-Glas ein — Bend 0.45, Dispersion 0.40, Frost 1px und Rim 0.13 als Standard. Setze sie für einen Teilbaum mit `GlassProvider`, für die Seite mit `setGlassDials`, in CSS mit `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (in px) und `--gl-rim-shine`, oder an einer Komponente über ihre `dials`-Prop (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Dokumentation

Alles ist mit Live-Demos auf **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)** dokumentiert:

- [Web-Komponenten](https://glacia.binyamfeyissa.dev/platform/web/components) — alle 100, mit Live-Vorschauen und Code
- [React-Native-Komponenten](https://glacia.binyamfeyissa.dev/platform/mobile/components) — alle 47, auf einem echten Telefon aufgezeichnet
- [Vorlagen](https://glacia.binyamfeyissa.dev/templates) — 47 vollständige Apps, gebaut aus Glacia-Teilen
- [Erste Schritte](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

Die Website ist auf English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어 und Русский verfügbar — sie wählt Ihre Sprache automatisch, und Sie können sie jederzeit über die Kopfzeile wechseln.

## Entwicklung

```bash
pnpm install
pnpm build
pnpm test
```

## Anerkennung

Glacia wird von **[Binyam Feyissa](https://github.com/binyamfeyissa)** erstellt und gepflegt. Die native Engine baut auf der Arbeit der Open-Source-Community auf, darunter [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) und [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## Lizenz

Glacia ist Open Source unter der [MIT License with Anti-Plagiarism & Brand Protection Terms](LICENSE).

Sie dürfen Glacia-Komponenten und -Pakete frei in Ihren eigenen persönlichen, kommerziellen und Open-Source-Anwendungen verwenden. Sie dürfen dieses Repository oder sein Komponentenregister nicht als konkurrierende eigenständige UI-Bibliothek erneut hosten, umbenennen oder weiterverbreiten, und Sie dürfen keine ursprüngliche Urheberschaft beanspruchen. „Glacia“ und sein Logo sind Marken von Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
