# Arxitektura

```
Brauzer (public/)                      Server (server/)
  screens.js   menyular                  app.js        HTTP + REST + Socket.io
  game-ui.js   savol, taymer, natija     auth.js       akkaunt va sessiya
  chat.js      chat            <──────>  sockets.js    serverlar, chat, yo'naltirish
  render/      2D sahna        Socket.io game/Game.js  o'yin qoidalari
                               REST      questions/    savollar
                                         db.js         SQLite
```

**Texnologiyalar:** Node.js, Express, Socket.io, SQLite (Node ichidagi `node:sqlite`), Canvas 2D. Mijoz kodi oddiy ES modullar, yig'ish (build) bosqichi yo'q.

## Asosiy qarorlar

- **Hakam server.** 25 soniyalik taymer, javobni tekshirish va ball serverda. To'g'ri javob o'yin tugagunicha brauzerga yuborilmaydi, shuning uchun reytingni soxtalashtirib bo'lmaydi.
- **Qoidalar bitta sinfda.** `Game` yakka va ko'p kishilik o'yin uchun bir xil: `walking → question → walking → … → over`. Tarmoqni bilmaydi, faqat `send()` ni chaqiradi.
- **Bitta kod, uch joy.** `Game.js`, `sockets.js` va `auth.js` Node serverida ham, Cloudflare'da ham bir xil ishlaydi. `Game.js` ni Android ilova internetsiz ham yuritadi.
- **Sahna qoidani bilmaydi.** `render/stage.js` faqat buyruq bajaradi: `chase()`, `breakLock()`, `openAndRun()`, `caught()`, `victory()`. Grafikani o'yin mantig'iga tegmasdan almashtirish mumkin.

## Bitta eshikning yo'li

1. `game:door`: har bir o'yinchiga o'z savoli va 25 soniya boradi. Maxluq bir tekis yaqinlashadi.
2. `game:answer`: o'yinchi javobi.
3. `game:correct`: o'sha o'yinchining qulfi sinadi.
4. `game:open`: hamma to'g'ri javob bergach eshik ochiladi, 3,2 soniyadan keyin yangi savol chiqadi.
5. `game:over`: xato javob, vaqt tugashi yoki 20-eshikdan keyingi g'alaba.

## Do'stlar bilan o'yin qoidalari

- Xonadagi o'yinchilar soni cheklanmagan. Amaldagi chegara: server turgan kompyuter va Wi-Fi quvvati.
- Har bir eshikda hammaga har xil savol tushadi. Eshik hamma to'g'ri javob bergach ochiladi.
- Ikki kishi boshlagan o'yinda bittasining xatosi ikkalasini ham tuttiradi. Uch va undan ko'p kishi boshlasa, faqat xato qilgan yoki ulgurmagan o'yinchi tutiladi, qolganlar oxirigacha davom etadi.
- Bittasi chiqib ketsa yoki 10 soniyada qayta ulanmasa, qolganlar davom etadi.
- Sahnada telefon ekranida 6 ta, keng ekranda 12 tagacha personaj chiziladi, qolganlari "+N" bo'lib ko'rinadi.

## Serverlar

"Server" (kodda `room`) xotirada turadigan xona: nomi, fan, daraja va istasangiz parol. Ochig'iga ro'yxatdan har kim kiradi, yopig'iga parol so'raladi. Bir o'yinchiga daqiqada cheklangan son xato parol yozish mumkin.

## Internetdagi server (`cloud/`)

Cloudflare Worker sayt fayllarini beradi, qolgan hammasini bitta Durable Object (`GameServer`) bajaradi: o'yinlar uning xotirasida, akkauntlar uning SQLite bazasida. Socket.io o'rnida `cloud/hub.js` va `cloud/socket-client.js`: hodisalar nomi bir xil, oddiy WebSocket. `cloud/build.mjs` hammasini `build/cloud` ga yig'adi.

## Tillar

O'zbekcha matn kalit vazifasini bajaradi, tarjimalar `[o'zbekcha, ruscha, inglizcha]` jadvallarida. Yagona tarjimon: `public/js/translator.js`.

- Interfeys: `public/js/lang.js`. `h()` matnni o'zi tarjima qiladi. O'yinchi yozgan narsa (nom, chat) `raw()` bilan beriladi.
- Savollar: bankda uch tilda, generatorlar uchun `server/questions/i18n/`. Server har bir o'yinchiga savolni o'z tilida yuboradi, shuning uchun bir serverda turli tilda o'ynash mumkin.

Yangi generator tarjimasiz qolsa, test yiqiladi.

## Yangilanish (`yangilanish/`)

- `.exe` ikki qismdan iborat: o'zgarmas `desktop/loader.js` va yangilanadigan `desktop/entry.js` (server, sayt, savollar). Loader `holat.json` dan versiyani ko'radi, imzoni (ed25519) va `app.bin` xeshini tekshirib o'rnatadi. Yangi versiya ochilmasa, keyingi safar avvalgisi ishlaydi.
- Internetdagi server javob bersa, `.exe` ham, `.apk` ham o'yinni o'sha yerda ochadi. Aks holda qurilmaning o'zida ishlaydi.

## .exe va .apk

- `desktop/build.mjs`: server, sayt va savollarni Node.js bilan birga bitta `LockedDoors.exe` ga joylaydi. O'yin Windows'dagi Edge'ning alohida dastur oynasida ochiladi, oyna yopilsa server ham to'xtaydi. Ma'lumotlar `%LOCALAPPDATA%\LockedDoors\data` da.
- `android/build.mjs`: sayt WebView ichida ishlaydi. `android/offline/` Socket.io va REST o'rnini bosadi va xuddi shu `Game.js` ni telefonning o'zida yuritadi. `online.js` internet bo'lsa haqiqiy serverga o'tkazadi, bo'lmasa bir xil Wi-Fi dagi kompyuter manziliga ulanish mumkin.

## Savollar takrorlanmasligi

Har bir fan va daraja ikki manbadan to'ldiriladi: JSON bank va generatorlar (`questions/subjects/`). Ko'rilgan har bir savolning kaliti `seen` jadvaliga yoziladi va shu o'yinchiga boshqa chiqmaydi. Test har bir fan va darajada ketma-ket 25 o'yin (500 savol) takrorsiz o'tishini tekshiradi. Bilimga oid ayrim generatorlar bitta savol matnini yangi variantlar to'plami bilan beradi ("Quyidagilardan qaysi biri qush?").

Yangi fan qo'shish: `questions/subjects/` da uch darajali fayl yarating va `questions/index.js` dagi `SUBJECTS` ro'yxatiga yozing. Interfeysda o'zi paydo bo'ladi.

## Ma'lumotlar bazasi

| Jadval | Vazifasi |
| --- | --- |
| `users` | nom, parol xeshi (scrypt), rang |
| `sessions` | kirish kalitining xeshi va muddati |
| `results` | har bir o'yin natijasi, reyting shundan hisoblanadi |
| `seen` | o'yinchi ko'rgan savollar |

Xonalar va davom etayotgan o'yinlar xotirada turadi: server qayta ishga tushsa, ular tugaydi.
