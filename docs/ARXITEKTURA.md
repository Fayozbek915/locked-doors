# Arxitektura

```
Brauzer (public/)                      Server (server/)
  screens.js   menyular                  app.js        HTTP + REST + Socket.io
  game-ui.js   savol, taymer, natija     auth.js       akkaunt va sessiya
  chat.js      chat            <──────>  sockets.js    xonalar, chat, yo'naltirish
  render/      2D sahna        Socket.io game/Game.js  o'yin qoidalari
                               REST      questions/    savollar
                                         db.js         SQLite
```

**Texnologiyalar:** Node.js, Express, Socket.io, SQLite (Node ichidagi `node:sqlite`), Canvas 2D. Mijoz kodi oddiy ES modullar, yig'ish (build) bosqichi yo'q.

## Asosiy qarorlar

- **Hakam server.** 25 soniyalik taymer, javobni tekshirish va ball serverda. To'g'ri javob o'yin tugagunicha brauzerga yuborilmaydi, shuning uchun reytingni soxtalashtirib bo'lmaydi.
- **Qoidalar bitta sinfda.** `Game` yakka va ikki kishilik o'yin uchun bir xil: `walking → question → walking → … → over`. Tarmoqni bilmaydi, faqat `send()` ni chaqiradi.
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

## .exe va .apk

- `desktop/build.mjs`: server, sayt va savollarni Node.js bilan birga bitta `LockedDoors.exe` ga joylaydi. O'yin Windows'dagi Edge'ning alohida dastur oynasida ochiladi, oyna yopilsa server ham to'xtaydi. Ma'lumotlar `%LOCALAPPDATA%\LockedDoors\data` da.
- `android/build.mjs`: sayt WebView ichida ishlaydi. `android/offline/` Socket.io va REST o'rnini bosadi va xuddi shu `Game.js` ni telefonning o'zida yuritadi. Do'stlar bilan o'yin uchun ilova kompyuterdagi server manziliga o'tadi.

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

Xonalar va davom etayotgan o'yinlar xotirada turadi: server qayta ishga tushsa, ular tugaydi. Bir nechta server nusxasi kerak bo'lsa, Socket.io uchun Redis adapter qo'shiladi.
