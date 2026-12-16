# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Componentes Liquid Glass para React y React Native.</strong><br>
  Refracción óptica real, luz especular en los bordes y profundidad: en la web, en iPhones más antiguos y en Android, no solo en los dispositivos más recientes.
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Componentes Liquid Glass de Glacia en acción" width="960" /></a>
</p>

---

### [Documentación y demos en vivo](https://glacia.binyamfeyissa.dev) | [Componentes web](https://glacia.binyamfeyissa.dev/platform/web/components) | [Componentes de React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Plantillas](https://glacia.binyamfeyissa.dev/templates)

---

> **Sin afiliación con Apple Inc.** Liquid Glass es el material de diseño de Apple, presentado con iOS 26. Glacia es una implementación independiente y de código abierto de ese material para la web y para React Native.

## ¿Por qué Glacia?

La mayoría de las bibliotecas de «glassmorphism» son solo un `backdrop-filter: blur(12px)` plano. Glacia curva la luz:

- **Refracción óptica real.** El contenido que se desplaza bajo una superficie de cristal se curva y se distorsiona visiblemente a lo largo de sus bordes redondeados, como lo haría a través de un cristal de verdad, con luz especular en los bordes y una sutil dispersión cromática. En la web, todos los navegadores —Chrome de escritorio incluido— usan el mismo motor de snapshot + WebGL2.
- **Un lenguaje de diseño, todas las plataformas.** Los mismos componentes, geometría y tokens en React (web) y React Native (iOS y Android).
- **Sin limitarse al iPhone más reciente.** En iOS 26+ Glacia usa el cristal nativo real de Apple. En versiones anteriores de iOS renderiza la refracción a partir de una captura de las vistas detrás de la superficie. En Android 13+ usa refracción con shaders AGSL; por debajo de eso, degrada con elegancia a desenfoque y tinte.
- **Todo incluido.** 100 componentes web, 47 componentes de React Native, tokens de diseño y 47 plantillas listas para usar, construidas enteramente con componentes de Glacia.

## Qué incluye

| Paquete | Qué es |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 componentes Liquid Glass para React en la web |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 componentes Liquid Glass para React Native y Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Tokens de diseño compartidos: desenfoque, refracción, radios, resortes, colores |

Además de [47 plantillas](https://glacia.binyamfeyissa.dev/templates): paneles, tiendas, banca, chat, fitness, viajes y más, para web y móvil. Tres son gratuitas; el resto cuesta $8 cada una.

## Instalación

### Web (React)

```bash
npm install glacia
```

Importa la hoja de estilos una vez en tu diseño raíz y luego usa los componentes:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Superficie Liquid Glass</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Observa cómo el fondo se curva y se refracta a lo largo de los bordes de esta tarjeta.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">Confirmar acción</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native y Expo

```bash
npx expo install glacia-native
```

Envuelve tu aplicación en `GlassProvider` con tu fondo como hijo y luego usa los componentes:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* tu fondo (foto, degradado o contenido de la aplicación) */}
      <SegmentedControl segments={["Día", "Semana", "Mes"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="Refracción" />
      <Button accessibilityLabel="Continuar" onPress={() => {}}>Continuar</Button>
    </GlassProvider>
  );
}
```

## Cómo funciona el cristal

| Plataforma | Renderizado |
| :--- | :--- |
| Todos los navegadores (Chrome, Safari, Firefox, móvil) | Snapshot + WebGL2: lo que hay detrás del cristal se captura en una imagen y luego se curva. Chrome de escritorio incluido: un solo motor, sin enrutamiento |
| Navegadores sin WebGL2 | Respaldo de esmerilado CSS, mismo diseño, sin cajas en blanco |
| iOS 26+ | El `UIGlassEffect` nativo real de Apple |
| iOS 16.4–25 | Refracción, dispersión, esmerilado y borde iluminado renderizados a partir de una captura de las vistas de detrás |
| Android 13+ | Refracción con shaders AGSL sobre un fondo en vivo |
| Android por debajo de 13, Expo Go | Degradación elegante de desenfoque a tinte, misma geometría |

Cada plataforma mantiene el mismo diseño, tipografía y contraste: sin saltos, sin fallos, sin superficies en blanco. Límites del snapshot: los iframes, las imágenes de otro origen, algunas sombras y los pseudoelementos pueden faltar o ser aproximados en el fondo capturado, y un fondo animado necesita `live` en `Card` para repintarse en cada fotograma.

Cuatro controles editan el cristal web: Bend 0.45, Dispersion 0.40, Frost 1px y Rim 0.13 por defecto. Ajústalos para un subárbol con `GlassProvider`, para la página con `setGlassDials`, en CSS con `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (en px) y `--gl-rim-shine`, o en un componente con su prop `dials` (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Documentación

Todo está documentado con demos en vivo en **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)**:

- [Componentes web](https://glacia.binyamfeyissa.dev/platform/web/components): los 100, con vistas previas en vivo y código
- [Componentes de React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components): los 47, grabados en un teléfono real
- [Plantillas](https://glacia.binyamfeyissa.dev/templates): 47 aplicaciones completas construidas con piezas de Glacia
- [Primeros pasos](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

El sitio web está disponible en English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어 y Русский: elige tu idioma automáticamente y puedes cambiarlo en cualquier momento desde el encabezado.

## Desarrollo

```bash
pnpm install
pnpm build
pnpm test
```

## Atribución

Glacia fue creado y es mantenido por **[Binyam Feyissa](https://github.com/binyamfeyissa)**. El motor nativo se basa en el trabajo de la comunidad de código abierto, incluidos [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) y [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## Licencia

Glacia es de código abierto bajo la [MIT License con términos contra el plagio y de protección de marca](LICENSE).

Puedes usar los componentes y paquetes de Glacia libremente en tus propias aplicaciones personales, comerciales y de código abierto. No puedes volver a alojar, cambiar la marca ni redistribuir este repositorio o su registro de componentes como una biblioteca de UI independiente competidora, ni reclamar la autoría original. «Glacia» y su logotipo son marcas comerciales de Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
