# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Componentes Liquid Glass para React e React Native.</strong><br>
  Refração óptica real, luz especular nas bordas e profundidade — na web, em iPhones mais antigos e no Android, não apenas nos dispositivos mais recentes.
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Componentes Liquid Glass da Glacia em ação" width="960" /></a>
</p>

---

### [Documentação e demos ao vivo](https://glacia.binyamfeyissa.dev) | [Componentes web](https://glacia.binyamfeyissa.dev/platform/web/components) | [Componentes React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Templates](https://glacia.binyamfeyissa.dev/templates)

---

> **Sem afiliação com a Apple Inc.** Liquid Glass é o material de design da Apple, apresentado com o iOS 26. Glacia é uma implementação independente e de código aberto desse material para a web e para React Native.

## Por que Glacia?

A maioria das bibliotecas de "glassmorphism" é apenas um `backdrop-filter: blur(12px)` plano. Glacia curva a luz:

- **Refração óptica de verdade.** O conteúdo que rola sob uma superfície de vidro se curva e se distorce visivelmente ao longo de suas bordas arredondadas, como aconteceria através de vidro de verdade — com luz especular nas bordas e dispersão cromática sutil. Na web, todos os navegadores — Chrome de desktop incluído — usam o mesmo motor de snapshot + WebGL2.
- **Uma linguagem de design, todas as plataformas.** Os mesmos componentes, geometria e tokens no React (web) e no React Native (iOS e Android).
- **Sem ficar preso ao iPhone mais recente.** No iOS 26+, Glacia usa o vidro nativo real da Apple. Em versões anteriores do iOS, renderiza a refração a partir de uma captura das views atrás da superfície. No Android 13+, usa refração com shaders AGSL; abaixo disso, degrada graciosamente para desfoque e tonalidade.
- **Tudo incluído.** 100 componentes web, 47 componentes React Native, tokens de design e 47 templates prontos, construídos inteiramente com componentes Glacia.

## O que há dentro

| Pacote | O que é |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 componentes Liquid Glass para React na web |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 componentes Liquid Glass para React Native e Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Tokens de design compartilhados: desfoque, refração, raios, molas, cores |

Além de [47 templates](https://glacia.binyamfeyissa.dev/templates) — dashboards, lojas, banco, chat, fitness, viagem e mais, para web e mobile. Três são gratuitos; os demais custam $8 cada.

## Instalação

### Web (React)

```bash
npm install glacia
```

Importe a folha de estilos uma vez no seu layout raiz e depois use os componentes:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Superfície Liquid Glass</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Veja o fundo se curvar e refratar ao longo das bordas deste card.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">Confirmar ação</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native e Expo

```bash
npx expo install glacia-native
```

Envolva seu app em `GlassProvider` com o fundo como filho e depois use os componentes:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* seu fundo (foto, gradiente ou conteúdo do app) */}
      <SegmentedControl segments={["Dia", "Semana", "Mês"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="Refração" />
      <Button accessibilityLabel="Continuar" onPress={() => {}}>Continuar</Button>
    </GlassProvider>
  );
}
```

## Como o vidro funciona

| Plataforma | Renderização |
| :--- | :--- |
| Todos os navegadores (Chrome, Safari, Firefox, celular) | Snapshot + WebGL2: o que está atrás do vidro é capturado em imagem e depois curvado. Chrome de desktop incluído — um só motor, sem roteamento |
| Navegadores sem WebGL2 | Fallback de fosco em CSS, mesmo layout, sem caixas vazias |
| iOS 26+ | O `UIGlassEffect` nativo real da Apple |
| iOS 16.4–25 | Refração, dispersão, fosco e borda iluminada renderizados a partir de uma captura das views de trás |
| Android 13+ | Refração com shaders AGSL sobre um fundo ao vivo |
| Android abaixo de 13, Expo Go | Degradação graciosa de desfoque para tonalidade, mesma geometria |

Cada plataforma mantém o mesmo layout, tipografia e contraste — sem saltos, sem travamentos, sem superfícies em branco. Limites do snapshot: iframes, imagens de outra origem, algumas sombras e pseudoelementos podem faltar ou ser aproximados no fundo capturado, e um fundo animado precisa de `live` no `Card` para ser repintado a cada quadro.

Quatro controles editam o vidro web — Bend 0.45, Dispersion 0.40, Frost 1px e Rim 0.13 por padrão. Defina-os para uma subárvore com `GlassProvider`, para a página com `setGlassDials`, em CSS com `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (em px) e `--gl-rim-shine`, ou em um componente com sua prop `dials` (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Documentação

Tudo está documentado com demos ao vivo em **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)**:

- [Componentes web](https://glacia.binyamfeyissa.dev/platform/web/components) — todos os 100, com prévias ao vivo e código
- [Componentes React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) — todos os 47, gravados em um celular real
- [Templates](https://glacia.binyamfeyissa.dev/templates) — 47 apps completos construídos com peças Glacia
- [Primeiros passos](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

O site está disponível em English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어 e Русский — ele escolhe seu idioma automaticamente, e você pode trocar a qualquer momento pelo cabeçalho.

## Desenvolvimento

```bash
pnpm install
pnpm build
pnpm test
```

## Atribuição

Glacia é criado e mantido por **[Binyam Feyissa](https://github.com/binyamfeyissa)**. O motor nativo se baseia no trabalho da comunidade de código aberto, incluindo [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) e [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## Licença

Glacia é de código aberto sob a [MIT License com Termos Anti-Plágio e de Proteção de Marca](LICENSE).

Você pode usar os componentes e pacotes Glacia livremente em seus próprios aplicativos pessoais, comerciais e de código aberto. Você não pode rehospedar, renomear a marca ou redistribuir este repositório ou seu registro de componentes como uma biblioteca de UI independente concorrente, nem reivindicar autoria original. "Glacia" e seu logotipo são marcas registradas de Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
