# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia ロゴ" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>React と React Native のための Liquid Glass コンポーネント。</strong><br>
  本物の光学的屈折、スペキュラーなリムライト、そして奥行き — Web でも、古い iPhone でも、Android でも。最新のデバイスだけのものではありません。
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/glacia"><img src="https://img.shields.io/npm/v/glacia.svg?label=glacia&color=0284c7" alt="glacia npm バージョン"></a>
  <a href="https://www.npmjs.com/package/glacia-native"><img src="https://img.shields.io/npm/v/glacia-native.svg?label=glacia-native&color=6366f1" alt="glacia-native npm バージョン"></a>
  <a href="https://www.npmjs.com/package/glacia-tokens"><img src="https://img.shields.io/npm/v/glacia-tokens.svg?label=glacia-tokens&color=059669" alt="glacia-tokens npm バージョン"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="ライセンス: MIT"></a>
  <a href="https://glacia.binyamfeyissa.dev"><img src="https://img.shields.io/badge/Docs-glacia.binyamfeyissa.dev-black.svg" alt="ドキュメント"></a>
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

---

### [ドキュメントとライブデモ](https://glacia.binyamfeyissa.dev) | [Web コンポーネント](https://glacia.binyamfeyissa.dev/platform/web/components) | [React Native コンポーネント](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [テンプレート](https://glacia.binyamfeyissa.dev/templates)

---

> **Apple Inc. とは関係ありません。** Liquid Glass は、iOS 26 とともに導入された Apple のデザインマテリアルです。Glacia は、Web と React Native 向けにそのマテリアルを独立に実装したオープンソースです。

## なぜ Glacia なのか？

ほとんどの「グラスモーフィズム」ライブラリは、平坦な `backdrop-filter: blur(12px)` にすぎません。Glacia は光を曲げます：

- **本物の光学的屈折。** ガラス面の下をスクロールするコンテンツが、丸みを帯びた縁に沿って目に見えて曲がり歪みます。本物のガラスを通して見るのと同じように — スペキュラーなリムライトと、わずかな色収差（クロマティックディスパーション）を伴います。
- **1つのデザイン言語、あらゆるプラットフォーム。** React（Web）と React Native（iOS と Android）で、同じコンポーネント、同じジオメトリ、同じトークンを使えます。
- **最新の iPhone に縛られません。** iOS 26 以降では、Glacia は Apple の本物のネイティブガラスを使います。それ以前の iOS では、面の背後にあるビューのキャプチャから屈折を描画します。Android 13 以降では AGSL シェーダーの屈折を使い、それ以下ではぼかしと色味へ滑らかにフォールバックします。
- **必要なものはすべて入り。** Web コンポーネント 105 個、React Native コンポーネント 47 個、デザイントークン、そして Glacia コンポーネントだけで作られた既製テンプレート 47 個。

## 内容

| パッケージ | 概要 |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | Web 上の React 向け Liquid Glass コンポーネント 105 個 |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | React Native と Expo 向け Liquid Glass コンポーネント 47 個 |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | 共通のデザイントークン：ぼかし、屈折、角丸、スプリング、カラー |

さらに [テンプレート 47 個](https://glacia.binyamfeyissa.dev/templates) — Web とモバイル向けのダッシュボード、ストアフロント、バンキング、チャット、フィットネス、旅行など。3 つは無料で、残りは各 $8 です。

## インストール

### Web（React）

```bash
npm install glacia
```

ルートレイアウトでスタイルシートを一度インポートしてから、コンポーネントを使ってください：

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Liquid Glass の面</CardTitle>
      </CardHeader>
      <CardContent>
        <p>このカードの縁に沿って背景が曲がり、屈折する様子をご覧ください。</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">操作を確定</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native と Expo

```bash
npx expo install glacia-native
```

アプリを `GlassProvider` で包み、背景（バックドロップ）をその子要素にしてから、コンポーネントを使ってください：

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* 背景（写真、グラデーション、またはアプリのコンテンツ） */}
      <SegmentedControl segments={["日", "週", "月"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="屈折" />
      <Button accessibilityLabel="続ける" onPress={() => {}}>続ける</Button>
    </GlassProvider>
  );
}
```

## ガラスの仕組み

| プラットフォーム | 描画 |
| :--- | :--- |
| Chromium（Chrome、Edge、Brave、Arc） | すりガラス風のぼかし + ライブ SVG ディスプレイスメント屈折 |
| Safari、Firefox | すりガラス風のぼかし、スペキュラーな縁のハイライト、柔らかな奥行き |
| iOS 26 以降 | Apple の本物のネイティブ `UIGlassEffect` |
| iOS 16.4–25 | 背後のビューのキャプチャから描画される屈折、ディスパーション、フロスト、光るボーダー |
| Android 13 以降 | ライブな背景の上での AGSL シェーダー屈折 |
| Android 13 未満、Expo Go | ぼかしから色味への滑らかなフォールバック、ジオメトリは同一 |

どの段階でもレイアウト、タイポグラフィ、コントラストは同じに保たれます — 跳ねたり、クラッシュしたり、面が空白になったりすることはありません。

## ドキュメント

すべて **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)** にライブデモ付きでドキュメント化されています：

- [Web コンポーネント](https://glacia.binyamfeyissa.dev/platform/web/components) — 全 105 個、ライブプレビューとコード付き
- [React Native コンポーネント](https://glacia.binyamfeyissa.dev/platform/mobile/components) — 全 47 個、実機で録画
- [テンプレート](https://glacia.binyamfeyissa.dev/templates) — Glacia のパーツで作られた完成アプリ 47 個
- [はじめに](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

Web サイトは English、简体中文、Español、Português (Brasil)、हिन्दी、日本語、Deutsch、Français、Bahasa Indonesia、한국어、Русский で利用できます — 言語は自動で選択され、ヘッダーからいつでも切り替えられます。

## 開発

```bash
pnpm install
pnpm build
pnpm test
```

## クレジット

Glacia は **[Binyam Feyissa](https://github.com/binyamfeyissa)** によって作成・維持されています。ネイティブエンジンは、[expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui)、[expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view)、[react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism) を含む、オープンソースコミュニティの成果の上に構築されています。

## ライセンス

Glacia は [MIT License with Anti-Plagiarism & Brand Protection Terms](LICENSE) のもとでオープンソースです。

Glacia のコンポーネントとパッケージは、ご自身の個人用、商用、オープンソースのアプリケーションで自由に使用できます。このリポジトリやそのコンポーネントレジストリを、競合する単体の UI ライブラリとして再ホスト、リブランド、再配布することはできず、原著作者であると主張することもできません。「Glacia」とそのロゴは Binyam Feyissa の商標です。

Copyright © 2026 **Binyam Feyissa**.
