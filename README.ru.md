# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Логотип Glacia" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Компоненты Liquid Glass для React и React Native.</strong><br>
  Настоящее оптическое преломление, зеркальный блик по краю и глубина — в вебе, на старых iPhone и на Android, а не только на самых новых устройствах.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/glacia"><img src="https://img.shields.io/npm/v/glacia.svg?label=glacia&color=0284c7" alt="Версия glacia в npm"></a>
  <a href="https://www.npmjs.com/package/glacia-native"><img src="https://img.shields.io/npm/v/glacia-native.svg?label=glacia-native&color=6366f1" alt="Версия glacia-native в npm"></a>
  <a href="https://www.npmjs.com/package/glacia-tokens"><img src="https://img.shields.io/npm/v/glacia-tokens.svg?label=glacia-tokens&color=059669" alt="Версия glacia-tokens в npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="Лицензия: MIT"></a>
  <a href="https://glacia.binyamfeyissa.dev"><img src="https://img.shields.io/badge/Docs-glacia.binyamfeyissa.dev-black.svg" alt="Документация"></a>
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Компоненты Liquid Glass от Glacia в действии" width="960" /></a>
</p>

---

### [Документация и живые демо](https://glacia.binyamfeyissa.dev) | [Веб-компоненты](https://glacia.binyamfeyissa.dev/platform/web/components) | [Компоненты React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Шаблоны](https://glacia.binyamfeyissa.dev/templates)

---

> **Не аффилировано с Apple Inc.** Liquid Glass — дизайн-материал Apple, представленный вместе с iOS 26. Glacia — независимая реализация этого материала с открытым исходным кодом для веба и React Native.

## Почему Glacia?

Большинство библиотек «стекломорфизма» — это просто плоский `backdrop-filter: blur(12px)`. Glacia преломляет свет:

- **Настоящее оптическое преломление.** Контент, прокручивающийся под стеклянной поверхностью, заметно изгибается и искажается вдоль её скруглённых краёв, как сквозь настоящее стекло, — с зеркальным бликом по краю и тонкой хроматической дисперсией. В вебе все браузеры — включая настольный Chrome — используют один и тот же движок snapshot + WebGL2.
- **Один дизайн-язык на всех платформах.** Одни и те же компоненты, геометрия и токены в React (веб) и React Native (iOS и Android).
- **Не привязано к самому новому iPhone.** На iOS 26+ Glacia использует настоящее нативное стекло Apple. На более ранних версиях iOS преломление отрисовывается из снимка представлений, находящихся за поверхностью. На Android 13+ используется преломление на AGSL-шейдерах; на более старых версиях оно плавно деградирует до размытия и тонировки.
- **Всё включено.** 100 веб-компонентов, 47 компонентов React Native, дизайн-токены и 47 готовых шаблонов, полностью собранных из компонентов Glacia.

## Что внутри

| Пакет | Что это |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 компонентов Liquid Glass для React в вебе |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 компонентов Liquid Glass для React Native и Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Общие дизайн-токены: размытие, преломление, радиусы, пружины, цвета |

Плюс [47 шаблонов](https://glacia.binyamfeyissa.dev/templates) — дашборды, витрины магазинов, банкинг, чаты, фитнес, путешествия и многое другое, для веба и мобильных устройств. Три из них бесплатные, остальные стоят по $8.

## Установка

### Веб (React)

```bash
npm install glacia
```

Импортируйте таблицу стилей один раз в корневом layout, а затем используйте компоненты:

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

### React Native и Expo

```bash
npx expo install glacia-native
```

Оберните приложение в `GlassProvider`, передав фон как его дочерний элемент, а затем используйте компоненты:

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

## Как работает стекло

| Платформа | Отрисовка |
| :--- | :--- |
| Все браузеры (Chrome, Safari, Firefox, мобильные) | Snapshot + WebGL2: то, что находится за стеклом, изображается, а затем изгибается. Включая настольный Chrome — один движок, без маршрутизации |
| Браузеры без WebGL2 | Запасной вариант — матовость на CSS, та же раскладка, без пустых блоков |
| iOS 26+ | Настоящий нативный `UIGlassEffect` от Apple |
| iOS 16.4–25 | Преломление, дисперсия, матовость и подсвеченная рамка, отрисованные из снимка представлений позади |
| Android 13+ | Преломление на AGSL-шейдерах поверх живого фона |
| Android ниже 13, Expo Go | Плавный откат от размытия к тонировке, та же геометрия |

Каждая платформа сохраняет одни и те же раскладку, типографику и контраст — без скачков, сбоев и пустых поверхностей. Ограничения снимка: в изображённом фоне могут отсутствовать или быть приблизительными iframe, изображения с другого источника, некоторые тени и псевдоэлементы, а анимированному фону нужен `live` у `Card`, чтобы перерисовываться каждый кадр.

Четыре регулятора настраивают веб-стекло — по умолчанию Bend 0.45, Dispersion 0.40, Frost 1px и Rim 0.13. Задавайте их для поддерева через `GlassProvider`, для страницы через `setGlassDials`, в CSS через `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (в px) и `--gl-rim-shine`, или у одного компонента через его prop `dials` (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Документация

Всё задокументировано с живыми демо на **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)**:

- [Веб-компоненты](https://glacia.binyamfeyissa.dev/platform/web/components) — все 100, с живыми предпросмотрами и кодом
- [Компоненты React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) — все 47, записанные на настоящем телефоне
- [Шаблоны](https://glacia.binyamfeyissa.dev/templates) — 47 полноценных приложений, собранных из частей Glacia
- [Начало работы](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

Сайт доступен на следующих языках: English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어 и Русский — он автоматически выбирает ваш язык, и вы можете переключить его в любой момент в шапке сайта.

## Разработка

```bash
pnpm install
pnpm build
pnpm test
```

## Благодарности

Glacia создан и поддерживается **[Binyam Feyissa](https://github.com/binyamfeyissa)**. Нативный движок опирается на работу сообщества открытого исходного кода, включая [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) и [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## Лицензия

Glacia — проект с открытым исходным кодом по лицензии [MIT License with Anti-Plagiarism & Brand Protection Terms](LICENSE).

Вы можете свободно использовать компоненты и пакеты Glacia в своих личных, коммерческих приложениях и приложениях с открытым исходным кодом. Вы не можете переразмещать, переименовывать или распространять этот репозиторий или его каталог компонентов как конкурирующую самостоятельную UI-библиотеку и не можете заявлять об исходном авторстве. «Glacia» и его логотип являются товарными знаками Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
