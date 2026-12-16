# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>React와 React Native를 위한 Liquid Glass 컴포넌트.</strong><br>
  실제 광학 굴절, 반사 테두리 빛, 그리고 깊이감 — 웹, 구형 iPhone, Android에서, 최신 기기에서만 가능한 것이 아닙니다.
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="실행 중인 Glacia Liquid Glass 컴포넌트" width="960" /></a>
</p>

---

### [문서 및 라이브 데모](https://glacia.binyamfeyissa.dev) | [웹 컴포넌트](https://glacia.binyamfeyissa.dev/platform/web/components) | [React Native 컴포넌트](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [템플릿](https://glacia.binyamfeyissa.dev/templates)

---

> **Apple Inc.와 제휴 관계가 없습니다.** Liquid Glass는 iOS 26과 함께 도입된 Apple의 디자인 소재입니다. Glacia는 웹과 React Native를 위해 이 소재를 독립적으로 오픈 소스로 구현한 것입니다.

## 왜 Glacia인가요?

대부분의 "glassmorphism" 라이브러리는 평평한 `backdrop-filter: blur(12px)`에 불과합니다. Glacia는 빛을 굴절시킵니다:

- **진정한 광학 굴절.** 유리 표면 아래로 스크롤되는 콘텐츠가 실제 유리를 통과할 때처럼 둥근 테두리를 따라 눈에 띄게 휘어지고 왜곡됩니다 — 반사 테두리 빛과 은은한 색 분산과 함께요. 웹에서는 데스크톱 Chrome을 포함해 모든 브라우저가 동일한 snapshot + WebGL2 엔진을 사용합니다.
- **하나의 디자인 언어, 모든 플랫폼.** React(웹)와 React Native(iOS 및 Android)에서 동일한 컴포넌트, 기하 구조, 토큰을 사용합니다.
- **최신 iPhone에만 묶이지 않습니다.** iOS 26+에서는 Glacia가 Apple의 실제 네이티브 유리를 사용합니다. 이전 iOS 버전에서는 표면 뒤 뷰를 캡처한 것으로 굴절을 렌더링합니다. Android 13+에서는 AGSL 셰이더 굴절을 사용하며, 그 이하에서는 블러와 틴트로 자연스럽게 저하됩니다.
- **필요한 모든 것이 포함되어 있습니다.** 웹 컴포넌트 100개, React Native 컴포넌트 47개, 디자인 토큰, 그리고 Glacia 컴포넌트만으로 만든 기성 템플릿 47개.

## 구성 요소

| 패키지 | 설명 |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 웹용 React를 위한 Liquid Glass 컴포넌트 100개 |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | React Native와 Expo를 위한 Liquid Glass 컴포넌트 47개 |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | 공유 디자인 토큰: 블러, 굴절, 반경, 스프링, 색상 |

여기에 [템플릿 47개](https://glacia.binyamfeyissa.dev/templates)가 더해집니다 — 대시보드, 스토어프론트, 뱅킹, 채팅, 피트니스, 여행 등 웹과 모바일용입니다. 3개는 무료이며, 나머지는 각각 $8입니다.

## 설치

### 웹 (React)

```bash
npm install glacia
```

루트 레이아웃에 스타일시트를 한 번 가져온 다음 컴포넌트를 사용하세요:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Liquid Glass 표면</CardTitle>
      </CardHeader>
      <CardContent>
        <p>이 카드의 테두리를 따라 배경이 휘어지고 굴절되는 모습을 보세요.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">작업 확인</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native 및 Expo

```bash
npx expo install glacia-native
```

배경을 자식으로 하여 앱을 `GlassProvider`로 감싼 다음 컴포넌트를 사용하세요:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* 배경 (사진, 그라데이션 또는 앱 콘텐츠) */}
      <SegmentedControl segments={["일", "주", "월"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="굴절" />
      <Button accessibilityLabel="계속" onPress={() => {}}>계속</Button>
    </GlassProvider>
  );
}
```

## 유리가 작동하는 방식

| 플랫폼 | 렌더링 |
| :--- | :--- |
| 모든 브라우저 (Chrome, Safari, Firefox, 모바일) | Snapshot + WebGL2: 유리 뒤에 있는 것을 그림으로 만든 뒤 휘게 합니다. 데스크톱 Chrome 포함 — 엔진은 하나, 라우팅 없음 |
| WebGL2가 없는 브라우저 | CSS 프로스트 폴백, 동일한 레이아웃, 빈 상자 없음 |
| iOS 26+ | Apple의 실제 네이티브 `UIGlassEffect` |
| iOS 16.4–25 | 뒤쪽 뷰를 캡처한 것으로 렌더링한 굴절, 분산, 프로스트, 빛나는 테두리 |
| Android 13+ | 실시간 배경 위의 AGSL 셰이더 굴절 |
| Android 13 미만, Expo Go | 자연스러운 블러-틴트 폴백, 동일한 기하 구조 |

모든 플랫폼에서 동일한 레이아웃, 타이포그래피, 대비를 유지합니다 — 점프도, 충돌도, 빈 표면도 없습니다. Snapshot의 한계: 그림으로 만든 배경에서는 iframe, 교차 출처 이미지, 일부 그림자와 의사 요소가 빠지거나 근사값일 수 있으며, 애니메이션 배경은 매 프레임 다시 그리려면 `Card`에 `live`가 필요합니다.

네 개의 다이얼로 웹 유리를 조정합니다 — 기본값은 Bend 0.45, Dispersion 0.40, Frost 1px, Rim 0.13입니다. 하위 트리에는 `GlassProvider`, 페이지에는 `setGlassDials`, CSS에서는 `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost`(px 단위), `--gl-rim-shine`, 단일 컴포넌트에는 그 `dials` prop으로 설정하세요 (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## 문서

모든 내용은 **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)**에서 라이브 데모와 함께 문서화되어 있습니다:

- [웹 컴포넌트](https://glacia.binyamfeyissa.dev/platform/web/components) — 전체 100개, 라이브 미리보기와 코드 포함
- [React Native 컴포넌트](https://glacia.binyamfeyissa.dev/platform/mobile/components) — 전체 47개, 실제 휴대폰에서 녹화
- [템플릿](https://glacia.binyamfeyissa.dev/templates) — Glacia 조각으로 만든 완성형 앱 47개
- [시작하기](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

웹사이트는 English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어, Русский 로 제공됩니다 — 언어를 자동으로 선택하며, 헤더에서 언제든지 전환할 수 있습니다.

## 개발

```bash
pnpm install
pnpm build
pnpm test
```

## 출처 표기

Glacia는 **[Binyam Feyissa](https://github.com/binyamfeyissa)**가 만들고 유지 관리합니다. 네이티브 엔진은 [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view), [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism)를 비롯한 오픈 소스 커뮤니티의 작업 위에 구축되었습니다.

## 라이선스

Glacia는 [표절 방지 및 브랜드 보호 조건이 포함된 MIT 라이선스](LICENSE) 하의 오픈 소스입니다.

Glacia 컴포넌트와 패키지를 개인, 상업 및 오픈 소스 애플리케이션에서 자유롭게 사용할 수 있습니다. 이 저장소나 그 컴포넌트 레지스트리를 경쟁하는 독립 UI 라이브러리로 다시 호스팅하거나, 브랜드를 변경하거나, 재배포할 수 없으며, 원작자임을 주장할 수 없습니다. "Glacia"와 그 로고는 Binyam Feyissa의 상표입니다.

Copyright © 2026 **Binyam Feyissa**.
