# Glacia

<p align="center">
  <img src="apps/docs/public/glacia-logo.png" alt="Glacia Logo" width="120" height="120" style="border-radius: 28px;" />
</p>

<h1 align="center">Glacia</h1>

<p align="center">
  <strong>Komponen Liquid Glass untuk React dan React Native.</strong><br>
  Pembiasan optik yang nyata, cahaya tepi spekular, dan kedalaman — di web, di iPhone lama, dan di Android, bukan hanya di perangkat terbaru.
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
  <a href="assets/glacia-demo.mp4"><img src="assets/glacia-demo.gif" alt="Komponen Liquid Glass Glacia beraksi" width="960" /></a>
</p>

---

### [Dokumentasi & demo langsung](https://glacia.binyamfeyissa.dev) | [Komponen web](https://glacia.binyamfeyissa.dev/platform/web/components) | [Komponen React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) | [Templat](https://glacia.binyamfeyissa.dev/templates)

---

> **Tidak berafiliasi dengan Apple Inc.** Liquid Glass adalah material desain Apple, yang diperkenalkan bersama iOS 26. Glacia adalah implementasi independen dan open-source dari material tersebut untuk web dan untuk React Native.

## Mengapa Glacia?

Sebagian besar pustaka "glassmorphism" hanyalah `backdrop-filter: blur(12px)` yang datar. Glacia membelokkan cahaya:

- **Pembiasan optik yang sesungguhnya.** Konten yang bergulir di bawah permukaan kaca terlihat membelok dan terdistorsi di sepanjang tepi membulatnya, seperti melalui kaca asli — dengan cahaya tepi spekular dan dispersi kromatik yang halus. Di web, setiap browser — termasuk Chrome desktop — menggunakan mesin snapshot + WebGL2 yang sama.
- **Satu bahasa desain, semua platform.** Komponen, geometri, dan token yang sama di React (web) dan React Native (iOS dan Android).
- **Tidak terkunci pada iPhone terbaru.** Di iOS 26+, Glacia menggunakan kaca natif asli Apple. Di versi iOS sebelumnya, Glacia me-render pembiasan dari tangkapan tampilan di belakang permukaan. Di Android 13+, Glacia menggunakan pembiasan shader AGSL; di bawahnya, Glacia menurun dengan anggun menjadi blur dan warna.
- **Sudah lengkap.** 100 komponen web, 47 komponen React Native, token desain, dan 47 templat siap pakai yang dibangun sepenuhnya dari komponen Glacia.

## Isinya

| Paket | Deskripsi |
| :--- | :--- |
| [`glacia`](https://www.npmjs.com/package/glacia) | 100 komponen Liquid Glass untuk React di web |
| [`glacia-native`](https://www.npmjs.com/package/glacia-native) | 47 komponen Liquid Glass untuk React Native dan Expo |
| [`glacia-tokens`](https://www.npmjs.com/package/glacia-tokens) | Token desain bersama: blur, pembiasan, radius, pegas, warna |

Ditambah [47 templat](https://glacia.binyamfeyissa.dev/templates) — dasbor, etalase toko, perbankan, obrolan, kebugaran, perjalanan, dan lainnya, untuk web dan seluler. Tiga di antaranya gratis; sisanya masing-masing $8.

## Instalasi

### Web (React)

```bash
npm install glacia
```

Impor stylesheet sekali di layout root Anda, lalu gunakan komponennya:

```tsx
import "glacia/styles.css";
import { Button, Card, CardHeader, CardTitle, CardContent, Slider, Switch } from "glacia";

export default function GlassCardDemo() {
  return (
    <Card style={{ maxWidth: 460 }}>
      <CardHeader>
        <CardTitle>Permukaan Liquid Glass</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Lihat latar belakang membelok dan membias di sepanjang tepi kartu ini.</p>
        <Slider defaultValue={[65]} max={100} step={1} />
        <Switch defaultChecked />
        <Button variant="filled">Konfirmasi Tindakan</Button>
      </CardContent>
    </Card>
  );
}
```

### React Native & Expo

```bash
npx expo install glacia-native
```

Bungkus aplikasi Anda dengan `GlassProvider` dengan latar belakang Anda sebagai anaknya, lalu gunakan komponennya:

```tsx
import { GlassProvider, Button, Switch, SegmentedControl } from "glacia-native";

export default function App() {
  return (
    <GlassProvider>
      {/* latar belakang Anda (foto, gradien, atau konten aplikasi) */}
      <SegmentedControl segments={["Hari", "Minggu", "Bulan"]} selectedIndex={0} onChange={() => {}} />
      <Switch value onValueChange={() => {}} accessibilityLabel="Pembiasan" />
      <Button accessibilityLabel="Lanjut" onPress={() => {}}>Lanjut</Button>
    </GlassProvider>
  );
}
```

## Cara kerja kaca

| Platform | Rendering |
| :--- | :--- |
| Semua browser (Chrome, Safari, Firefox, seluler) | Snapshot + WebGL2: apa yang ada di belakang kaca digambarkan, lalu dibelokkan. Termasuk Chrome desktop — satu mesin, tanpa perutean |
| Browser tanpa WebGL2 | Fallback frost CSS, tata letak sama, tanpa kotak kosong |
| iOS 26+ | `UIGlassEffect` natif asli Apple |
| iOS 16.4–25 | Pembiasan, dispersi, keburaman, dan batas bercahaya yang di-render dari tangkapan tampilan di belakangnya |
| Android 13+ | Pembiasan shader AGSL di atas latar belakang langsung |
| Android di bawah 13, Expo Go | Fallback blur-ke-warna yang anggun, geometri yang sama |

Setiap platform mempertahankan tata letak, tipografi, dan kontras yang sama — tidak ada lompatan, tidak ada kerusakan, tidak ada permukaan kosong. Batas snapshot: iframe, gambar lintas asal, sebagian bayangan, dan pseudo-elemen dapat hilang atau hanya perkiraan pada latar yang digambarkan, dan latar beranimasi memerlukan `live` pada `Card` agar digambar ulang setiap frame.

Empat dial mengedit kaca web — Bend 0.45, Dispersion 0.40, Frost 1px, dan Rim 0.13 secara default. Atur untuk subpohon dengan `GlassProvider`, untuk halaman dengan `setGlassDials`, di CSS dengan `--gl-glass-bend`, `--gl-glass-dispersion`, `--gl-glass-frost` (dalam px), dan `--gl-rim-shine`, atau pada satu komponen dengan prop `dials`-nya (`Glass`, `Button`, `Card`, `SearchField`, `SegmentedControl`, `ButtonGroup`, `TabBar`, `NavigationTabs`, `Slider`, `Switch`, `Checkbox`).

## Dokumentasi

Semuanya didokumentasikan dengan demo langsung di **[glacia.binyamfeyissa.dev](https://glacia.binyamfeyissa.dev)**:

- [Komponen web](https://glacia.binyamfeyissa.dev/platform/web/components) — semua 100, dengan pratinjau langsung dan kode
- [Komponen React Native](https://glacia.binyamfeyissa.dev/platform/mobile/components) — semua 47, direkam di ponsel asli
- [Templat](https://glacia.binyamfeyissa.dev/templates) — 47 aplikasi lengkap yang dibangun dari komponen Glacia
- [Memulai](https://glacia.binyamfeyissa.dev/platform/web/getting-started)

Situs web tersedia dalam English, 简体中文, Español, Português (Brasil), हिन्दी, 日本語, Deutsch, Français, Bahasa Indonesia, 한국어, dan Русский — situs memilih bahasa Anda secara otomatis, dan Anda dapat menggantinya kapan saja dari header.

## Pengembangan

```bash
pnpm install
pnpm build
pnpm test
```

## Atribusi

Glacia dibuat dan dipelihara oleh **[Binyam Feyissa](https://github.com/binyamfeyissa)**. Mesin natifnya dibangun di atas karya komunitas open-source, termasuk [expo-liquid-glass-ui](https://github.com/capthndsme/expo-liquid-glass-ui), [expo-liquid-glass-view](https://github.com/rit3zh/expo-liquid-glass-view), dan [react-native-liquid-glassmorphism](https://github.com/himanshu-lal4/react-native-liquid-glassmorphism).

## Lisensi

Glacia adalah open source di bawah [Lisensi MIT dengan Ketentuan Anti-Plagiarisme & Perlindungan Merek](LICENSE).

Anda dapat menggunakan komponen dan paket Glacia secara bebas dalam aplikasi pribadi, komersial, dan open-source Anda sendiri. Anda tidak boleh menghosting ulang, mengganti merek, atau mendistribusikan ulang repositori ini atau registri komponennya sebagai pustaka UI mandiri yang bersaing, dan Anda tidak boleh mengklaim kepengarangan asli. "Glacia" dan logonya adalah merek dagang Binyam Feyissa.

Copyright © 2026 **Binyam Feyissa**.
