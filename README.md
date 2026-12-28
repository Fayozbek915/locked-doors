# Locked Doors

20 ta eshik, har birida 25 soniya va ortingizdan kelayotgan maxluq. Bilim sinovchi 2D o'yin: yakka yoki do'stlar bilan (o'yinchilar soni cheklanmagan), telefon, planshet, noutbuk va kompyuterda brauzer orqali ishlaydi.

## Ishga tushirish

1. [Node.js](https://nodejs.org) ning 22.13 yoki undan yangi versiyasini o'rnating.
2. Shu papkada terminal ochib yozing:

   ```
   npm install
   npm start
   ```

3. Terminalda chiqqan manzilni oching: `http://localhost:3000`

## Telefonda va do'st bilan o'ynash

- **Bir xil Wi-Fi da:** terminalda "Do'stlar uchun" deb yozilgan manzilni (masalan, `http://192.168.1.5:3000`) telefon brauzerida oching. Ochilmasa, kompyuterning xavfsizlik devori (firewall) Node.js ga ruxsat berganini tekshiring.
- **Internet orqali:** pastdagi "Internetdagi server" bo'limiga qarang.
- **Server:** "Serverlar" → "Server ochish". Ochiq serverga istagan odam ro'yxatdan kiradi, yopig'iga parol kerak. Kod yoki taklif havolasi bilan ham kirsa bo'ladi. Ikkalasi bitta serverga ulangan bo'lishi kerak.

## Internetdagi server

O'yin Cloudflare Workers'ning bepul tarifida ishlaydi. Bir marta ulansa bas: keyin GitHub'dagi `main` tarmog'iga tushgan har bir o'zgarish saytga o'zi chiqadi.

1. [Cloudflare: Import a repository](https://dash.cloudflare.com/?to=/:account/workers-and-pages/create) sahifasini oching va GitHub'ni ulang.
2. `locked-doors` ni tanlab, hech narsani o'zgartirmasdan **Deploy** ni bosing.

O'yin manzili: https://locked-doors.fayozbek634.workers.dev

Sinab ko'rish: `npx wrangler dev`.

## Yangi savol qo'shish

`server/questions/bank/<fan>.json` faylini oching. Har bir savol uch tilda bitta qator, **birinchi javob doim to'g'risi** (o'yinda variantlar aralashtiriladi). Uch tilda javoblar tartibi bir xil bo'lsin:

```json
{ "uz": ["Savol matni", "To'g'ri javob", "Noto'g'ri 1", "Noto'g'ri 2", "Noto'g'ri 3"],
  "ru": ["...", "...", "...", "...", "..."],
  "en": ["...", "...", "...", "...", "..."] }
```

Ona tili savollari faqat o'zbekcha, ular oddiy `["Savol", "To'g'ri", ...]` ko'rinishida yoziladi.

Serverni qayta ishga tushirish shart emas: yangi savollar keyingi o'yindan boshlab chiqadi.

## Sozlamalar va testlar

Vaqt, ball va eshiklar soni `server/config.js` da. Testlar: `npm test`.

Kod tuzilishi: [docs/ARXITEKTURA.md](docs/ARXITEKTURA.md).

## Yangilanish chiqarish

Sayt `main` ga tushgan har o'zgarishdan keyin o'zi yangilanadi. `.exe` va `.apk` uchun:

1. `package.json` dagi `version` ni oshiring. APK ham o'zgargan bo'lsa, `android/AndroidManifest.xml` dagi `versionCode` va `versionName` ni oshirib, APK ni qayta yig'ing.
2. `node yangilanish/chiqarish.mjs <maxfiy kalit.pem> --apk=build/LockedDoors.apk` (APK o'zgarmagan bo'lsa, `--apk` siz).
3. O'zgarishlarni `main` ga yuboring.

O'yinchidagi `.exe` keyingi ochilishda o'zi yangilanadi. Android ilova yangi versiyani yuklab olishni taklif qiladi. Maxfiy kalitni hech qachon GitHub'ga qo'ymang.

## .exe va .apk yig'ish

- **Windows (.exe):** `npm install`, keyin `node desktop/build.mjs <node.exe yo'li> LockedDoors.exe`. `node.exe` versiyasi o'zingizdagi Node bilan bir xil bo'lsin.
- **Android (.apk):** Ubuntu'da `node android/build.mjs <keystore> <parol fayli> LockedDoors.apk`. Kerakli paketlar shu faylning boshida yozilgan.
