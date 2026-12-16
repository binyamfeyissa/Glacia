# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Des composants Liquid Glass pour React et React Native.</strong><br>
  Une vraie réfraction optique, une lumière spéculaire sur les bords et de la profondeur — sur le web, sur les anciens iPhone et sur Android, pas seulement sur les appareils les plus récents.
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Composants Liquid Glass de Glacia en action" width="960" /></a>
</p>

---

### [Documentation et démos en direct](https://glacia.binyamfeyissa.dev) | [Composants web](https://glacia.binyamfeyissa.dev/platform/web/components) | [Composants React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Modèles](https://glacia.binyamfeyissa.dev/templates)

---

> **Sans affiliation avec Apple Inc.** Liquid Glass est le matériau de design d'Apple, introduit avec iOS 26. Glacia est une implémentation indépendante et open source de ce matériau pour le web et pour React Native.

## Pourquoi Glacia ?

La plupart des bibliothèques de « glassmorphism » ne sont qu'un simple `backdrop-filter: blur(12px)` plat. Glacia courbe la lumière :

- **Une vraie réfraction optique.** Le contenu qui défile sous une surface de verre se courbe et se déforme visiblement le long de ses bords arrondis, comme à travers du vrai verre — avec une lumière spéculaire sur les bords et une subtile dispersion chromatique. Sur le web, tous les navigateurs — Chrome de bureau inclus — utilisent le même moteur snapshot + WebGL2.
- **Un seul langage de design, toutes les plateformes.** Les mêmes composants, la même géométrie et les mêmes tokens sur React (web) et React Native (iOS et Android).
- **Pas limité au dernier iPhone.** Sur iOS 26+, Glacia utilise le vrai verre natif d'Apple. Sur les versions antérieures d'iOS, il rend la réfraction à partir d'une capture des vues situées derrière la surface. Sur Android 13+, il utilise la réfraction par shader AGSL ; en dessous, il se dégrade en douceur vers le flou et la teinte.
- **Tout est inclus.** 100 composants web, 47 composants React Native, des tokens de design et 47 modèles prêts à l'emploi, construits entièrement à partir de composants Glacia.

## Ce qu'il contient

| Package | Description |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 composants Liquid Glass pour React sur le web |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 composants Liquid Glass pour React Native et Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Tokens de design partagés : flou, réfraction, rayons, ressorts, couleurs |

Plus [47 modèles](https://glacia.binyamfeyissa.dev/templates) — tableaux de bord, boutiques, banque, chat, fitness, voyage et bien plus, pour le web et le mobile. Trois sont gratuits ; les autres coûtent 8 $ chacun.

## Installation

### Web (React)

```bash
npm install glacia
```

Importez la feuille de style une fois dans votre layout racine, puis utilisez les composants :

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Surface Liquid Glass</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Regardez l'arrière-plan se courber et se réfracter le long des bords de cette carte.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">Confirmer l'action</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native et Expo

```bash
npx expo install glacia-native
```

Enveloppez votre application dans `GlassProvider` avec votre arrière-plan comme enfant, puis utilisez les composants :

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* votre arrière-plan (photo, dégradé ou contenu de l'application) */}
      <SegmentedControl segments={["Jour", "Semaine", "Mois"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="Réfraction" />
      <Button accessibilityLabel="Continuer" onPress={() => {}}>Continuer</Button>
    </GlassProvider>
  );
}
```

## Comment fonctionne le verre

| Plateforme | Rendu |
| :--- | :--- |
| Tous les navigateurs (Chrome, Safari, Firefox, mobile) | Snapshot + WebGL2 : ce qui se trouve derrière le verre est capturé en image, puis courbé. Chrome de bureau inclus — un seul moteur, aucun routage |
| Navigateurs sans WebGL2 | Repli en givre CSS, même mise en page, aucune boîte vide |
| iOS 26+ | Le vrai `UIGlassEffect` natif d'Apple |
| iOS 16.4–25 | Réfraction, dispersion, givre et bordure éclairée rendus à partir d'une capture des vues situées derrière |
| Android 13+ | Réfraction par shader AGSL sur un arrière-plan en direct |
| Android inférieur à 13, Expo Go | Repli gracieux du flou vers la teinte, même géométrie |

Chaque plateforme conserve la même mise en page, la même typographie et le même contraste — aucun saut, aucun plantage, aucune surface vide. Limites du snapshot : les iframes, les images d'une autre origine, certaines ombres et les pseudo-éléments peuvent être absents ou approximatifs dans l'arrière-plan capturé, et un arrière-plan animé a besoin de `live` sur `Card` pour être repeint à chaque image.

Quatre réglages modifient le verre web — Bend 0.45, Dispersion 0.40, Frost 1px et Rim 0.13 par défaut. Réglez-les pour un sous-arbre avec `GlassProvider`, pour la page avec `setGlassDials`, en CSS avec `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (en px) et `--gl-rim-shine`, ou sur un composant avec sa prop `dials` (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Documentation

Tout est documenté avec des démos en direct sur **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)** :

- [Composants web](https://glacia.binyamfeyissa.dev/platform/web/components) — les 100, avec aperçus en direct et code
- [Composants React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) — les 47, enregistrés sur un vrai téléphone
- [Modèles](https://glacia.binyamfeyissa.dev/templates) — 47 applications complètes construites à partir de pièces Glacia
- [Pour commencer](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

Le site web est disponible en English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어 et Русский — il choisit votre langue automatiquement, et vous pouvez en changer à tout moment depuis l'en-tête.

## Développement

```bash
pnpm install
pnpm build
pnpm test
```

## Attribution

Glacia est créé et maintenu par **[Binyam Feyissa](https://github.com/binyamfeyissa)**. Le moteur natif s'appuie sur le travail de la communauté open source, notamment [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) et [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## Licence

Glacia est open source sous la [licence MIT avec conditions anti-plagiat et de protection de la marque](LICENSE).

Vous pouvez utiliser librement les composants et les packages Glacia dans vos propres applications personnelles, commerciales et open source. Vous ne pouvez pas réhéberger, re-marquer ou redistribuer ce dépôt ou son registre de composants en tant que bibliothèque d'interface utilisateur autonome concurrente, et vous ne pouvez pas revendiquer la paternité originale. « Glacia » et son logo sont des marques de Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
