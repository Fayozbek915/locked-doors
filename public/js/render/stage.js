/**
 * Sahna: kamera, personajlar, eshiklar va maxluqni birga harakatlantiradi.
 * O'yin qoidalarini bilmaydi, faqat buyruqlarni bajaradi:
 *   intro(), resume(), chase(), breakLock(), openAndRun(), caught(), victory(), attract()
 *
 * Barcha narsaning o'rni bitta `s` o'qi bo'ylab beriladi (koridor bo'yicha yo'l).
 * Ekrandagi x esa chuqurlikka qarab siljiydi: x = s - siljish(y).
 */
import { drawAstronaut, STRIDE } from './astronaut.js';
import { Background } from './background.js';
import { drawDoor, drawLock, lockPoint } from './door.js';
import { drawMonster, strideOf } from './monster.js';
import { clamp, DOOR_GAP, easeInOut, easeOut, FLOOR_BACK, FLOOR_FRONT, INK, lerp, SKEW, STOP_BEFORE, VIEW_H, zoneOf } from './palette.js';
import { Particles } from './particles.js';

const doorS = (n) => n * DOOR_GAP;
const stopS = (n) => doorS(n) - STOP_BEFORE;
const shiftAt = (y) => (SKEW * (FLOOR_FRONT - y)) / (FLOOR_FRONT - FLOOR_BACK);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const CATCH_GAP = 118; // shu masofada maxluq personajga tegadi
const ROW_GAP = 64;    // guruhda bir qator keyingisidan shuncha orqada yuradi

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bg = new Background();
    this.fx = new Particles();
    this.players = [];
    this.doors = new Map(); // raqam -> { open, target, locks: [boshlangan vaqt | null] }
    this.s = 0; this.cam = null; this.monsterS = -9999;
    this.time = 0; this.walkPhase = 0; this.monsterPhase = 0;
    this.shake = 0; this.flash = null; this.danger = 0;
    this.act = { type: 'idle' };
    this.onStep = null;
    this.lastDoor = Infinity; // oxirgi eshikdan keyin koridor ochiq
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!document.hidden) { this.update(dt, now); this.draw(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    // O'yinda tor ekranda ham kamida 430 birlik ko'rinadi, menyu foni esa ekranni to'liq qoplaydi.
    this.viewW = clamp((VIEW_H * w) / h, this.act?.type === 'attract' ? 100 : 430, 1500);
    this.scale = this.canvas.width / this.viewW;
    this.offY = this.canvas.height - VIEW_H * this.scale; // pol doim pastda turadi
    if (this.offY > 0) this.offY /= 2;
    this.bg.setScale(Math.min(2.5, this.scale));
  }

  // ---------- Buyruqlar ----------
  /** players: [{ id, username, hex, me }] - istalgancha. O'zingiz birinchi bo'lib turishi kerak. */
  setPlayers(players) {
    this.players = players.map((p) => ({ ...p, back: 0, gone: false }));
    this.crowd = players.length > 2; // ikkitagacha har kimning o'z qulfi, ko'pchilikda bitta umumiy qulf
    this.formation(1);
  }

  /** Safdagilarni 3 qatorli guruhga joylaydi. Kimdir chiqsa, qolganlar silliq surilib to'ladi. */
  formation(k) {
    const alive = this.players.filter((p) => !p.gone);
    const cols = this.viewW < 700 ? 2 : 4;
    const lanes = alive.length === 1 ? [364] : alive.length === 2 ? [334, 388] : [396, 332, 364];
    alive.forEach((p, i) => {
      const y = lanes[i % 3], back = Math.floor(i / 3) * ROW_GAP + (alive.length > 2 && i % 3 ? 26 : 0);
      p.shown = i < cols * 3; // kamera sig'diradigan qism, qolganlar soni yozuvda
      p.y = p.y === undefined ? y : lerp(p.y, y, k); p.back = lerp(p.back, back, k);
    });
    this.hidden = Math.max(0, alive.length - cols * 3);
    this.tail = Math.max(0, ...alive.filter((p) => p.shown).map((p) => p.back));
  }

  door(n) {
    if (!this.doors.has(n)) this.doors.set(n, { open: 0, target: 0, locks: this.crowd ? [null] : this.players.map(() => null) });
    return this.doors.get(n);
  }

  reset() { this.retreatFrom = undefined; this.doors.clear(); this.fx.list = []; this.shake = 0; this.flash = null; this.danger = 0; this.cam = null; }

  attract(hex) {
    this.reset();
    this.setPlayers([{ id: 0, username: '', hex }]);
    this.s = 300; this.monsterS = this.s - 270;
    this.act = { type: 'attract' };
    this.lastDoor = Infinity;
    this.resize();
  }

  intro(ms) {
    this.reset();
    this.s = stopS(1) - 780; this.monsterS = -9999;
    this.walkTo(1, ms - 150);
    this.resize();
  }

  walkTo(n, ms, delay = 0) {
    this.act = { type: 'walk', door: n, from: this.s, to: stopS(n), start: performance.now() + delay, ms };
  }

  /** Qayta ulanganda to'g'ridan-to'g'ri kerakli eshik oldiga qo'yadi. */
  resume(door, answered) {
    this.reset();
    this.s = stopS(door); this.monsterS = -9999;
    const d = this.door(door);
    if (!this.crowd) this.players.forEach((p, i) => { if (answered.has(p.id)) d.locks[i] = -9; });
    this.act = { type: 'idle' };
    this.resize();
  }

  /** Maxluq `leftMs` ichida bir tekis yaqinlashib, roppa-rossa nol soniyada yetib keladi. */
  chase(door, leftMs, totalMs) {
    this.s = stopS(door);
    const span = Math.min(640, this.viewW * this.anchor() + 70 - CATCH_GAP * 0.2);
    this.act = { type: 'chase', door, end: performance.now() + leftMs, total: totalMs, span };
  }

  breakLock(playerId, door) {
    const i = this.players.findIndex((p) => p.id === playerId);
    if (i < 0) return;
    if (this.crowd) { // umumiy qulf hamma javob bergach sinadi, hozir o'yinchining o'zi chaqnaydi
      const p = this.players[i];
      if (p.shown) this.fx.burst(this.s - p.back - shiftAt(p.y), p.y - 90, 12, ['#3ddc84', '#a8ffcf', '#ffffff'], { size: 7, speed: 200 });
      if (p.me) this.flash = { color: '61,220,132', start: this.time, ms: 0.55 };
      return;
    }
    this.smash(i, door);
  }

  smash(i, door) {
    this.door(door).locks[i] = this.time;
    const p = lockPoint(doorS(door), i, this.crowd ? 1 : this.players.length);
    this.fx.burst(p.x, p.y + 12, 34, ['#3ddc84', '#a8ffcf', '#ffe14d', '#ffffff'], { size: 9 });
    this.flash = { color: '61,220,132', start: this.time, ms: 0.55 };
  }

  openAndRun(door, ms) {
    const now = performance.now();
    if (this.crowd) this.smash(0, door);
    this.retreatFrom = this.monsterS;
    this.act = { type: 'open', door, at: now + 420, then: () => this.walkTo(door + 1, ms - 1150) };
  }

  /** `victims` - tutilgan o'yinchilar id lari. */
  caught(victims, done) {
    this.victims = victims;
    this.act = { type: 'caught', start: performance.now(), from: Math.max(this.monsterS, this.s - this.viewW * 0.7), done };
    this.shake = 9;
    this.flash = { color: '240,56,74', start: this.time, ms: 0.5 };
  }

  victory(door, done) {
    if (this.crowd) this.smash(0, door);
    this.act = { type: 'open', door, at: performance.now() + 420, then: () => {
      this.act = { type: 'win', from: this.s, start: performance.now(), done };
    } };
  }

  playerGone(id) { const p = this.players.find((x) => x.id === id); if (p) p.gone = true; }

  // ---------- Har kadr ----------
  /** Personaj ekran enining qaysi qismida turishi. */
  anchor() { return this.viewW < 700 ? 0.5 : 0.46; }

  update(dt, now) {
    this.time += dt;
    const a = this.act, before = this.s, monsterBefore = this.monsterS;
    let run = 0, mRun = 0, mouth = 0.3;
    this.danger = 0;

    if (a.type === 'attract') {
      this.s += 215 * dt; run = 1; mRun = 1; mouth = 0.5 + Math.sin(this.time * 4) * 0.3;
      this.monsterS = this.s - 275 + Math.sin(this.time * 0.9) * 28;
      const next = Math.ceil(this.monsterS / DOOR_GAP);
      for (let n = next; n <= next + 1; n++) {
        const d = this.door(n);
        if (this.s > doorS(n) - 260) { d.target = 1; if (d.locks[0] === null) this.breakLock(0, n); }
      }
      this.flash = null;
    } else if (a.type === 'walk') {
      const t = clamp((now - a.start) / a.ms);
      this.s = lerp(a.from, a.to, t < 1 ? 0.35 * easeInOut(t) + 0.65 * t : 1);
      run = t > 0 && t < 1 ? 1 : 0;
      if (this.retreatFrom !== undefined && t > 0 && t < 0.5) { this.monsterS += 150 * dt; mRun = 1; mouth = 0.8; }
      // Personaj o'tib bo'lgach eshik orqasidan yopiladi va maxluq narigi tomonda qoladi.
      const behind = this.doors.get(a.door - 1);
      if (behind?.target && this.s > doorS(a.door - 1) + 170) behind.target = 0;
      this.monsterS = Math.min(this.monsterS, doorS(a.door - 1) - 130);
    } else if (a.type === 'chase') {
      const left = clamp((a.end - now) / a.total);
      this.monsterS = this.s - this.tail - CATCH_GAP - a.span * left;
      mRun = 0.25 + (1 - left) * 0.5; mouth = 0.2 + (1 - left) * 0.6;
      this.danger = clamp((0.36 - left) / 0.36);
    } else if (a.type === 'open') {
      if (now > a.at) this.door(a.door).target = 1;
      if (now > a.at + 480) a.then();
    } else if (a.type === 'caught') {
      const t = clamp((now - a.start - 250) / 480);
      this.monsterS = lerp(a.from, this.s - 62, t * t);
      mRun = 1; mouth = t < 1 ? 1 : 0.15 + Math.abs(Math.sin(this.time * 14)) * 0.5;
      this.danger = 1;
      if (t === 1 && !a.hit) { a.hit = true; this.shake = 16; this.fx.burst(this.s - 40, 300, 26, ['#c04dff', '#ffffff', '#ffe14d'], { size: 10 }); }
      if (now - a.start > 1900 && a.done) { const d = a.done; a.done = null; d(); }
    } else if (a.type === 'win') {
      const t = clamp((now - a.start) / 1500);
      this.s = a.from + 460 * t; run = t < 1 ? 1 : 0; a.cheer = t === 1;
      if (t === 1) {
        this.monsterS = -9999;
        if (Math.random() < dt * 9) this.fx.burst(this.cam + Math.random() * this.viewW, 60, 14, ['#ffc928', '#f0384a', '#3ddc84', '#33d6e5', '#ff6fb5'], { shape: 'rect', gravity: 260, life: 2.2, up: 0, size: 11 });
        if (now - a.start > 2300 && a.done) { const d = a.done; a.done = null; d(); }
      }
    }

    for (const d of this.doors.values()) d.open += clamp(d.target - d.open, -dt * 2.6, dt * 2.4);
    this.run = lerp(this.run ?? 0, run, clamp(dt * 14));
    this.mRun = mRun; this.mouth = mouth;
    const prevPhase = this.walkPhase;
    this.walkPhase += Math.abs(this.s - before) / (STRIDE * 0.8);
    this.formation(clamp(dt * 5));
    for (const p of this.players) if (p.gone) p.back += 620 * dt; // chiqib ketgan ortda qoladi
    if (this.onStep && run && a.type !== 'attract' && Math.floor(prevPhase / Math.PI) !== Math.floor(this.walkPhase / Math.PI)) this.onStep();
    // Oyoqlar bosib o'tilgan yo'lga mos qadam tashlaydi, shunda maxluq joyida sirg'anmaydi.
    this.monsterPhase += clamp((this.monsterS - monsterBefore) / (strideOf(mRun) * 0.64), 0, 20 * dt);
    this.shake = Math.max(0, this.shake - dt * 22);
    this.fx.update(dt);

    const want = this.s - 60 - this.viewW * this.anchor() + (this.viewW < 700 ? 20 : 60);
    this.cam = this.cam === null ? want : lerp(this.cam, want, clamp(dt * 7));
    for (const n of this.doors.keys()) if (doorS(n) < this.cam - 400) this.doors.delete(n);
  }

  draw() {
    const { ctx, scale, viewW } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = INK; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const k = calm.matches ? 0 : this.shake;
    ctx.setTransform(scale, 0, 0, scale, (-this.cam + (Math.random() - 0.5) * k) * scale, this.offY + (Math.random() - 0.5) * k * scale);

    const doorOf = (s) => Math.max(1, Math.ceil(s / DOOR_GAP));
    this.bg.draw(ctx, this.cam - 10, viewW + 20, (x) => zoneOf(doorOf(x + SKEW)));

    // Chuqurlik tartibi: `s` katta bo'lgani orqada, shuning uchun avval chiziladi.
    const items = [];
    for (let n = doorOf(this.cam); doorS(n) - SKEW < this.cam + viewW && n <= this.lastDoor; n++) items.push([doorS(n), () => this.drawDoorAt(n)]);
    const hit = this.act.type === 'caught' && this.act.hit;
    this.players.forEach((p) => {
      if (p.shown && p.back < 900) items.push([this.s - p.back - p.y / 1000, () => this.drawPlayer(p, hit && this.victims.includes(p.id))]);
    });
    if (this.monsterS > this.cam - 300) {
      items.push([this.monsterS, () => this.at(this.monsterS, 372, () => {
        ctx.scale(1.12, 1.12);
        drawMonster(ctx, { time: this.time, phase: this.monsterPhase, run: this.mRun, mouth: this.mouth });
      })]);
    }
    items.sort((a, b) => b[0] - a[0]).forEach(([, fn]) => fn());
    this.fx.draw(ctx);
    if (this.hidden) {
      ctx.font = '26px "Russo One", sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 7;
      ctx.strokeStyle = INK; ctx.fillStyle = '#ffc928';
      const hx = this.s - this.tail - 90;
      ctx.strokeText(`+${this.hidden}`, hx, 196); ctx.fillText(`+${this.hidden}`, hx, 196);
    }

    // Ekran bo'ylab effektlar: xavf qizilligi va javob chaqnashi
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const { width: w, height: h } = this.canvas;
    const wash = (rgb, alpha, inner) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.hypot(w, h) * 0.55);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${alpha})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    };
    if (this.danger > 0) wash('240,20,50', this.danger * (0.42 + 0.2 * Math.sin(this.time * 7)), 0.25);
    if (this.flash) {
      const t = (this.time - this.flash.start) / this.flash.ms;
      if (t >= 1) this.flash = null;
      else wash(this.flash.color, 0.75 * (1 - easeOut(t)), 0.05);
    }
  }

  at(s, y, fn) {
    this.ctx.save(); this.ctx.translate(s - shiftAt(y), y); fn(); this.ctx.restore();
  }

  drawPlayer(p, eaten) {
    const { ctx } = this;
    this.at(this.s - p.back, p.y, () => {
      if (eaten) { ctx.translate(-34, -18); ctx.rotate(-1.2 + Math.sin(this.time * 24) * 0.12); ctx.scale(0.86, 0.86); }
      const scared = this.act.type === 'caught' ? 1 : this.danger;
      drawAstronaut(ctx, { hex: p.hex, time: this.time + p.y, walk: this.run, phase: this.walkPhase + p.y / 40, scared, cheer: this.act.cheer });
      if (p.username && !eaten && (!this.crowd || p.me)) {
        ctx.font = '800 15px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = '#fff';
        // Oldingi qatordagi nom oyoq ostida: aks holda u sherigining yuzini to'sadi
        const y = p.y > 380 ? 21 : -152;
        ctx.strokeText(p.username, 0, y); ctx.fillText(p.username, 0, y);
      }
    });
  }

  drawDoorAt(n) {
    const d = this.door(n), x = doorS(n);
    drawDoor(this.ctx, x, { number: this.act.type === 'attract' ? ((n - 1) % 20) + 1 : n, open: d.open, zone: zoneOf(n), unlocked: d.locks.every((l, i) => l !== null || (!this.crowd && this.players[i].gone)), time: this.time });
    d.locks.forEach((l, i) => {
      if (!this.crowd && this.players[i].gone && l === null) return;
      const color = this.players.length === 2 ? this.players[i].hex : '#ffc928';
      drawLock(this.ctx, lockPoint(x, i, d.locks.length), { color, broken: l === null ? null : this.time - l, time: this.time });
    });
  }
}
