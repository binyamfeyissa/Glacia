# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia लोगो" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>React और React Native के लिए Liquid Glass कंपोनेंट।</strong><br>
  वास्तविक ऑप्टिकल अपवर्तन, स्पेकुलर रिम लाइट और गहराई — वेब पर, पुराने iPhone पर और Android पर, केवल सबसे नए डिवाइसों पर नहीं।
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/glacia"><img src="https://img.shields.io/npm/v/glacia.svg?label=glacia&color=0284c7" alt="glacia npm संस्करण"></a>
  <a href="https://www.npmjs.com/package/glacia-native"><img src="https://img.shields.io/npm/v/glacia-native.svg?label=glacia-native&color=6366f1" alt="glacia-native npm संस्करण"></a>
  <a href="https://www.npmjs.com/package/glacia-tokens"><img src="https://img.shields.io/npm/v/glacia-tokens.svg?label=glacia-tokens&color=059669" alt="glacia-tokens npm संस्करण"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="लाइसेंस: MIT"></a>
  <a href="https://glacia.binyamfeyissa.dev"><img src="https://img.shields.io/badge/Docs-glacia.binyamfeyissa.dev-black.svg" alt="दस्तावेज़"></a>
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Glacia Liquid Glass कंपोनेंट एक्शन में" width="960" /></a>
</p>

---

### [दस्तावेज़ और लाइव डेमो](https://glacia.binyamfeyissa.dev) | [वेब कंपोनेंट](https://glacia.binyamfeyissa.dev/platform/web/components) | [React Native कंपोनेंट](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [टेम्प्लेट](https://glacia.binyamfeyissa.dev/templates)

---

> **Apple Inc. से संबद्ध नहीं है।** Liquid Glass Apple का डिज़ाइन मटीरियल है, जिसे iOS 26 के साथ पेश किया गया था। Glacia वेब और React Native के लिए उस मटीरियल का एक स्वतंत्र, ओपन-सोर्स कार्यान्वयन है।

## Glacia क्यों?

अधिकांश "glassmorphism" लाइब्रेरी केवल एक सपाट `backdrop-filter: blur(12px)` होती हैं। Glacia प्रकाश को मोड़ता है:

- **सच्चा ऑप्टिकल अपवर्तन।** किसी ग्लास सतह के नीचे स्क्रॉल होती सामग्री उसके गोल किनारों के साथ स्पष्ट रूप से मुड़ती और विकृत होती है, ठीक वैसे ही जैसे असली काँच से होकर दिखती है — स्पेकुलर रिम लाइट और हल्के क्रोमैटिक डिस्पर्शन के साथ। वेब पर हर ब्राउज़र — डेस्कटॉप Chrome समेत — वही snapshot + WebGL2 इंजन इस्तेमाल करता है।
- **एक डिज़ाइन भाषा, हर प्लेटफ़ॉर्म।** React (वेब) और React Native (iOS और Android) पर वही कंपोनेंट, वही ज्यामिति और वही टोकन।
- **सबसे नए iPhone तक सीमित नहीं।** iOS 26+ पर Glacia Apple के असली नेटिव ग्लास का उपयोग करता है। पुराने iOS संस्करणों पर यह सतह के पीछे के व्यू के कैप्चर से अपवर्तन रेंडर करता है। Android 13+ पर यह AGSL शेडर अपवर्तन का उपयोग करता है; उससे नीचे यह सहजता से ब्लर और टिंट में बदल जाता है।
- **सब कुछ शामिल है।** 100 वेब कंपोनेंट, 47 React Native कंपोनेंट, डिज़ाइन टोकन और पूरी तरह Glacia कंपोनेंट से बने 47 तैयार टेम्प्लेट।

## इसमें क्या है

| पैकेज | यह क्या है |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | वेब पर React के लिए 100 Liquid Glass कंपोनेंट |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | React Native और Expo के लिए 47 Liquid Glass कंपोनेंट |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | साझा डिज़ाइन टोकन: ब्लर, अपवर्तन, त्रिज्याएँ, स्प्रिंग, रंग |

इसके अलावा [47 टेम्प्लेट](https://glacia.binyamfeyissa.dev/templates) — वेब और मोबाइल के लिए डैशबोर्ड, स्टोरफ़्रंट, बैंकिंग, चैट, फ़िटनेस, यात्रा और बहुत कुछ। तीन मुफ़्त हैं; बाकी प्रत्येक $8 के हैं।

## इंस्टॉल करें

### वेब (React)

```bash
npm install glacia
```

अपने रूट लेआउट में स्टाइलशीट को एक बार इम्पोर्ट करें, फिर कंपोनेंट का उपयोग करें:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Liquid Glass सतह</CardTitle>
      </CardHeader>
      <CardContent>
        <p>देखें कि इस कार्ड के किनारों के साथ पृष्ठभूमि कैसे मुड़ती और अपवर्तित होती है।</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">कार्रवाई की पुष्टि करें</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native और Expo

```bash
npx expo install glacia-native
```

अपने ऐप को `GlassProvider` में लपेटें, जिसमें आपका बैकड्रॉप उसका चाइल्ड हो, फिर कंपोनेंट का उपयोग करें:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* आपका बैकड्रॉप (फ़ोटो, ग्रेडिएंट या ऐप सामग्री) */}
      <SegmentedControl segments={["दिन", "सप्ताह", "महीना"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="अपवर्तन" />
      <Button accessibilityLabel="जारी रखें" onPress={() => {}}>जारी रखें</Button>
    </GlassProvider>
  );
}
```

## ग्लास कैसे काम करता है

| प्लेटफ़ॉर्म | रेंडरिंग |
| :--- | :--- |
| सभी ब्राउज़र (Chrome, Safari, Firefox, मोबाइल) | Snapshot + WebGL2: ग्लास के पीछे जो है, उसकी तस्वीर ली जाती है, फिर उसे मोड़ा जाता है। डेस्कटॉप Chrome समेत — एक ही इंजन, कोई रूटिंग नहीं |
| WebGL2 रहित ब्राउज़र | CSS फ़्रॉस्ट फ़ॉलबैक, वही लेआउट, कोई खाली बॉक्स नहीं |
| iOS 26+ | Apple का असली नेटिव `UIGlassEffect` |
| iOS 16.4–25 | पीछे के व्यू के कैप्चर से रेंडर किया गया अपवर्तन, डिस्पर्शन, फ़्रॉस्ट और रोशन बॉर्डर |
| Android 13+ | लाइव बैकड्रॉप पर AGSL शेडर अपवर्तन |
| Android 13 से नीचे, Expo Go | सहज ब्लर-से-टिंट फ़ॉलबैक, वही ज्यामिति |

हर प्लेटफ़ॉर्म वही लेआउट, टाइपोग्राफ़ी और कंट्रास्ट बनाए रखता है — कोई उछाल नहीं, कोई क्रैश नहीं, कोई खाली सतह नहीं। Snapshot की सीमाएँ: तस्वीर वाले बैकड्रॉप में iframes, क्रॉस-ऑरिजिन इमेज, कुछ शैडो और स्यूडो-एलिमेंट गायब या अनुमानित हो सकते हैं, और एनिमेटेड बैकड्रॉप के लिए `Card` पर `live` चाहिए ताकि वह हर फ़्रेम में फिर से बने।

चार डायल वेब ग्लास को एडिट करते हैं — डिफ़ॉल्ट रूप से Bend 0.45, Dispersion 0.40, Frost 1px और Rim 0.13। इन्हें सबट्री के लिए `GlassProvider` से, पेज के लिए `setGlassDials` से, CSS में `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (px में) और `--gl-rim-shine` से, या किसी एक कंपोनेंट पर उसके `dials` प्रॉप से सेट करें (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`)।

## दस्तावेज़

सब कुछ **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)** पर लाइव डेमो के साथ दस्तावेज़ित है:

- [वेब कंपोनेंट](https://glacia.binyamfeyissa.dev/platform/web/components) — सभी 100, लाइव प्रीव्यू और कोड के साथ
- [React Native कंपोनेंट](https://glacia.binyamfeyissa.dev/platform/mobile/components) — सभी 47, असली फ़ोन पर रिकॉर्ड किए गए
- [टेम्प्लेट](https://glacia.binyamfeyissa.dev/templates) — Glacia के हिस्सों से बने 47 पूर्ण ऐप
- [शुरुआत करें](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

वेबसाइट English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어 और Русский में उपलब्ध है — यह आपकी भाषा स्वतः चुन लेती है, और आप हेडर से किसी भी समय बदल सकते हैं।

## विकास

```bash
pnpm install
pnpm build
pnpm test
```

## श्रेय

Glacia को **[Binyam Feyissa](https://github.com/binyamfeyissa)** ने बनाया और बनाए रखा है। नेटिव इंजन ओपन-सोर्स समुदाय के काम पर आधारित है, जिसमें [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view) और [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism) शामिल हैं।

## लाइसेंस

Glacia [MIT License with Anti-Plagiarism & Brand Protection Terms](LICENSE) के अंतर्गत ओपन सोर्स है।

आप अपने स्वयं के व्यक्तिगत, व्यावसायिक और ओपन-सोर्स अनुप्रयोगों में Glacia कंपोनेंट और पैकेज का स्वतंत्र रूप से उपयोग कर सकते हैं। आप इस रिपॉज़िटरी या इसके कंपोनेंट रजिस्ट्री को एक प्रतिस्पर्धी स्टैंडअलोन UI लाइब्रेरी के रूप में पुनः होस्ट, पुनः ब्रांड या पुनर्वितरित नहीं कर सकते, और आप मूल लेखकत्व का दावा नहीं कर सकते। "Glacia" और इसका लोगो Binyam Feyissa के ट्रेडमार्क हैं।

Copyright © 2026 **Binyam Feyissa**.
