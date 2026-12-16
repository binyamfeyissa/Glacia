# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>面向 React 和 React Native 的 Liquid Glass 组件。</strong><br>
  真实的光学折射、镜面边缘高光与层次深度——适用于网页、较旧的 iPhone 和 Android，而不仅仅是最新的设备。
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/glacia"><img src="https://img.shields.io/npm/v/glacia.svg?label=glacia&color=0284c7" alt="glacia npm version"></a>
  <a href="https://www.npmjs.com/package/glacia-native"><img src="https://img.shields.io/npm/v/glacia-native.svg?label=glacia-native&color=6366f1" alt="glacia-native npm version"></a>
  <a href="https://www.npmjs.com/package/glacia-tokens"><img src="https://img.shields.io/npm/v/glacia-tokens.svg?label=glacia-tokens&color=059669" alt="glacia-tokens npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://glacia.binyamfeyissa.dev"><img src="https://img.shields.io/badge/Docs-glacia.binyamfeyissa.dev-black.svg" alt="Documentation"></a>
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Glacia Liquid Glass 组件演示" width="960" /></a>
</p>

---

### [文档与在线演示](https://glacia.binyamfeyissa.dev) | [Web 组件](https://glacia.binyamfeyissa.dev/platform/web/components) | [React Native 组件](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [模板](https://glacia.binyamfeyissa.dev/templates)

---

> **与 Apple Inc. 无关联。** Liquid Glass 是 Apple 的设计材质，随 iOS 26 推出。Glacia 是该材质面向网页和 React Native 的独立开源实现。

## 为什么选择 Glacia？

大多数“玻璃拟态”库只是一个扁平的 `backdrop-filter: blur(12px)`。Glacia 则会弯折光线：

- **真正的光学折射。** 在玻璃表面下滚动的内容会沿着其圆角边缘明显弯曲和变形，就像透过真实玻璃看到的一样——同时带有镜面边缘高光和细腻的色散效果。在 Web 上，所有浏览器——包括桌面版 Chrome——都使用同一个 snapshot + WebGL2 引擎。
- **一套设计语言，覆盖所有平台。** React（Web）和 React Native（iOS 与 Android）使用相同的组件、几何形状和设计令牌。
- **不受限于最新的 iPhone。** 在 iOS 26+ 上，Glacia 使用 Apple 真正的原生玻璃效果。在更早的 iOS 版本上，它会根据表面后方视图的捕获画面渲染折射效果。在 Android 13+ 上，它使用 AGSL 着色器折射；在更低版本上则优雅降级为模糊和色调效果。
- **开箱即用。** 100 个 Web 组件、47 个 React Native 组件、设计令牌，以及 47 个完全由 Glacia 组件构建的现成模板。

## 包含内容

| 包 | 说明 |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 面向 Web 端 React 的 100 个 Liquid Glass 组件 |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 面向 React Native 和 Expo 的 47 个 Liquid Glass 组件 |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | 共享设计令牌：模糊、折射、圆角、弹簧动画、颜色 |

此外还有 [47 个模板](https://glacia.binyamfeyissa.dev/templates)——仪表盘、商店、银行、聊天、健身、旅行等，适用于 Web 和移动端。其中 3 个免费；其余每个售价 $8。

## 安装

### Web（React）

```bash
npm install glacia
```

在根布局中导入一次样式表，然后即可使用组件：

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Liquid Glass 表面</CardTitle>
      </CardHeader>
      <CardContent>
        <p>观察背景如何沿着这张卡片的边缘弯曲和折射。</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">确认操作</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native 与 Expo

```bash
npx expo install glacia-native
```

将应用包裹在 `GlassProvider` 中，并把背景作为其子元素，然后即可使用组件：

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* 你的背景（照片、渐变或应用内容） */}
      <SegmentedControl segments={["日", "周", "月"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="折射" />
      <Button accessibilityLabel="继续" onPress={() => {}}>继续</Button>
    </GlassProvider>
  );
}
```

## 玻璃效果的工作原理

| 平台 | 渲染方式 |
| :--- | :--- |
| 所有浏览器（Chrome、Safari、Firefox、移动端） | Snapshot + WebGL2：将玻璃后面的内容成像，然后弯折该图像。包括桌面版 Chrome——只有一个引擎，没有路由分流 |
| 不支持 WebGL2 的浏览器 | CSS 磨砂回退，布局相同，没有空白框 |
| iOS 26+ | Apple 真正的原生 `UIGlassEffect` |
| iOS 16.4–25 | 根据后方视图的捕获画面渲染折射、色散、磨砂和发光边框 |
| Android 13+ | 在实时背景上使用 AGSL 着色器折射 |
| Android 13 以下、Expo Go | 优雅的模糊到色调降级方案，保持相同几何形状 |

每个平台都保持相同的布局、排版和对比度——没有跳动、没有崩溃、没有空白表面。Snapshot 的限制：在成像的背景中，iframe、跨域图片、部分阴影和伪元素可能缺失或只是近似；动画背景需要在 `Card` 上设置 `live`，才能每帧重绘。

四个旋钮可调节 Web 玻璃——默认值为 Bend 0.45、Dispersion 0.40、Frost 1px 和 Rim 0.13。用 `GlassProvider` 为子树设置，用 `setGlassDials` 为整个页面设置，在 CSS 中用 `--gl-glass-bend`、`--gl-glass-dispersion`、`--gl-glass-frost`（以 px 为单位）和 `--gl-rim-shine` 设置，或用单个组件的 `dials` prop 设置（`Glass`、`Button`、`Card`、`SearchField`、`SegmentedControl`、`ButtonGroup`、`TabBar`、`NavigationTabs`、`Slider`、`Switch`、`Checkbox`）。

## 文档

所有内容都在 **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)** 上配有在线演示：

- [Web 组件](https://glacia.binyamfeyissa.dev/platform/web/components)——全部 100 个，附在线预览和代码
- [React Native 组件](https://glacia.binyamfeyissa.dev/platform/mobile/components)——全部 47 个，在真实手机上录制
- [模板](https://glacia.binyamfeyissa.dev/templates)——47 个由 Glacia 组件构建的完整应用
- [快速开始](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

网站提供 English、简体中文、Español、Português (Brasil)、हिन्दी、日本語、Deutsch、Français、Bahasa Indonesia、한국어 和 Русский——它会自动选择你的语言，你也可以随时从页眉切换。

## 开发

```bash
pnpm install
pnpm build
pnpm test
```

## 致谢

Glacia 由 **[Binyam Feyissa](https://github.com/binyamfeyissa)** 创建并维护。其原生引擎建立在开源社区工作的基础之上，包括 [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui)、[expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) 和 [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism)。

## 许可证

Glacia 是开源软件，采用[附带反抄袭与品牌保护条款的 MIT License](LICENSE)。

你可以在自己的个人、商业和开源应用中自由使用 Glacia 组件和包。你不得将本仓库或其组件注册表重新托管、重新品牌化或重新分发为竞争性的独立 UI 库，也不得声称自己是原创作者。“Glacia”及其标志是 Binyam Feyissa 的商标。

Copyright © 2026 **Binyam Feyissa**。
