import { num, pick, rnd } from '../lib.js';

// Erkin tushish tezlanishi barcha masalalarda g = 10 m/s² deb olingan.
export default {
  oson: [
    () => { const v = rnd(4, 30) * 5, t = rnd(2, 8); return num(`Avtomobil ${v * t} km yo'lni ${t} soatda bosib o'tdi. Uning tezligi qancha?`, v, { unit: 'km/soat', step: 5 }); },
    () => { const v = rnd(2, 25), t = rnd(3, 30); return num(`Jism ${v} m/s tezlik bilan ${t} s harakatlandi. Qancha yo'l bosdi?`, v * t, { unit: 'm', near: [v + t] }); },
    () => { const m = rnd(2, 60); return num(`Massasi ${m} kg bo'lgan jismga ta'sir etuvchi og'irlik kuchi qancha? (g = 10 m/s²)`, m * 10, { unit: 'N', near: [m, m * 100, m + 10] }); },
    () => { const k = rnd(2, 40); return num(`${k * 18} km/soat necha m/s ga teng?`, k * 5, { unit: 'm/s', step: 5 }); },
    () => { const r = rnd(2, 12), V = rnd(2, 12); return num(`Hajmi ${V} m³, zichligi ${r * 100} kg/m³ bo'lgan jismning massasi qancha?`, r * 100 * V, { unit: 'kg', step: 100 }); },
    () => { const n = rnd(2, 95); return num(`${n * 100} gramm necha kilogramm?`, n / 10, { unit: 'kg', near: [n, n / 100, n * 10] }); },
  ],
  ortacha: [
    () => { const I = rnd(2, 12), R = rnd(3, 25); return num(`Kuchlanish ${I * R} V, qarshilik ${R} Ω. Tok kuchi qancha?`, I, { unit: 'A', step: 1 }); },
    () => { const m = rnd(2, 20), a = rnd(2, 12); return num(`Massasi ${m} kg jismga ${m * a} N kuch ta'sir qilsa, u qanday tezlanish oladi?`, a, { unit: 'm/s²', step: 1 }); },
    () => { const m = rnd(1, 10) * 2, v = rnd(2, 12); return num(`Massasi ${m} kg, tezligi ${v} m/s bo'lgan jismning kinetik energiyasi qancha?`, (m * v * v) / 2, { unit: 'J', near: [m * v * v, m * v] }); },
    () => { const m = rnd(1, 20), h = rnd(2, 25); return num(`Massasi ${m} kg jism ${h} m balandlikda. Potensial energiyasi qancha? (g = 10 m/s²)`, m * h * 10, { unit: 'J', near: [m * h, m * h * 5] }); },
    () => { const U = pick([12, 24, 110, 220]), I = rnd(2, 15); return num(`Kuchlanish ${U} V, tok kuchi ${I} A. Elektr quvvati qancha?`, U * I, { unit: 'W', near: [U + I] }); },
    () => { const F = rnd(5, 50) * 10, S = rnd(2, 10); return num(`${F * S} N kuch ${S} m² yuzaga tik ta'sir qilmoqda. Bosim qancha?`, F, { unit: 'Pa', near: [F * S * S], step: 10 }); },
    () => { const F = rnd(5, 60), s = rnd(2, 30); return num(`${F} N kuch jismni kuch yo'nalishida ${s} m ga siljitdi. Bajarilgan ish qancha?`, F * s, { unit: 'J', near: [F + s] }); },
    () => { const m = rnd(1, 9), dt = rnd(2, 9) * 10; return num(`${m} kg suvni ${dt} °C ga isitish uchun qancha issiqlik kerak? (c = 4200 J/(kg·°C))`, (4.2 * m * dt), { unit: 'kJ', near: [42 * m * dt, 4.2 * dt * (m + 1)] }); },
    () => { const f = rnd(2, 50) * 10, l = rnd(2, 9); return num(`Chastotasi ${f} Hz, to'lqin uzunligi ${l} m bo'lgan to'lqinning tezligi qancha?`, f * l, { unit: 'm/s', near: [f / l, f + l] }); },
  ],
  qiyin: [
    () => { const [a, b] = pick([[3, 6], [6, 12], [4, 12], [10, 15], [20, 30], [12, 24], [5, 20], [10, 40]]), k = rnd(1, 5); return num(`${a * k} Ω va ${b * k} Ω qarshiliklar parallel ulangan. Umumiy qarshilik qancha?`, (a * b * k) / (a + b), { unit: 'Ω', near: [(a + b) * k, (b - a) * k], step: 1 }); },
    () => { const t = rnd(2, 9); const up = rnd(0, 20); return num(`Jism ${up ? `${up} m/s boshlang'ich tezlik bilan pastga otildi` : 'erkin tushmoqda'}. ${t} s ichida qancha yo'l bosadi? (g = 10 m/s², havo qarshiligi hisobga olinmasin)`, up * t + 5 * t * t, { unit: 'm', near: [up * t + 10 * t * t, up * t + 10 * t] }); },
    () => { const m = rnd(1, 6), M = rnd(1, 6), u = rnd(2, 10); return num(`Massasi ${m} kg, tezligi ${u * (m + M)} m/s bo'lgan jism tinch turgan ${M} kg li jismga urilib, u bilan birga harakatlandi. Umumiy tezlik qancha?`, u * m, { unit: 'm/s', near: [u * (m + M), u * M], step: 1 }); },
    () => { const m = rnd(1, 10), r = rnd(1, 5), v = rnd(2, 6) * r; return num(`Massasi ${m} kg jism radiusi ${r} m aylana bo'ylab ${v} m/s tezlikda harakatlanmoqda. Markazga intilma kuch qancha?`, (m * v * v) / r, { unit: 'N', near: [m * v, m * v * v, (m * v) / r] }); },
    () => { const tc = pick([300, 250, 200]), e = pick([20, 25, 40, 50, 60]); const th = tc / (1 - e / 100); if (!Number.isInteger(th)) return num(`Isitkich harorati 500 K, sovitkichniki ${tc} K. Ideal issiqlik mashinasining FIK qancha?`, (1 - tc / 500) * 100, { unit: '%', step: 10 }); return num(`Isitkich harorati ${th} K, sovitkichniki ${tc} K. Ideal issiqlik mashinasining FIK qancha?`, e, { unit: '%', near: [100 - e], step: 5 }); },
    () => { const v = rnd(1, 8) * 10, a = pick([2, 4, 5, 10]); return num(`${v} m/s tezlikdagi avtomobil ${a} m/s² tezlanish bilan tormozlandi. To'xtaguncha qancha yo'l bosadi?`, (v * v) / (2 * a), { unit: 'm', near: [v / a, (v * v) / a] }); },
    () => { const C = rnd(2, 20), U = rnd(2, 20) * 10; return num(`Sig'imi ${C} μF kondensator ${U} V gacha zaryadlangan. Uning zaryadi qancha?`, C * U, { unit: 'μC', near: [U / C, (C * U) / 2] }); },
    () => { const F = pick([10, 12, 15, 20, 30]), k = rnd(2, 5); return num(`Yig'uvchi linzaning fokus masofasi ${F} sm, buyum undan ${F * k} sm uzoqda. Tasvir linzadan qanday masofada hosil bo'ladi?`, (F * k) / (k - 1), { unit: 'sm', near: [F * (k - 1), F, F * k] }); },
    () => { const p = rnd(1, 9), V = rnd(2, 9), k = rnd(2, 5); return num(`Gaz izotermik siqilib, hajmi ${V * k} l dan ${V} l gacha kamaydi. Dastlabki bosim ${p} atm bo'lsa, keyingi bosim qancha?`, p * k, { unit: 'atm', near: [p / k, p + k, p], step: 1 }); },
    () => { const k = rnd(1, 20) * 100, x = pick([10, 20, 30, 40]); return num(`Bikrligi ${k} N/m prujina ${x} sm ga cho'zildi. Uning potensial energiyasi qancha?`, (k * (x / 100) ** 2) / 2, { unit: 'J', near: [(k * x) / 100, k * (x / 100) ** 2] }); },
  ],
};
