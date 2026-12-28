/** O'yin ekrani: savol paneli, taymer, holat satri va yakuniy oyna. */
import { isMuted, sound, toggleMute } from './audio.js';
import { avatar, confirmBox, h, icon, num } from './dom.js';
import { fullscreenButton } from './fullscreen.js';
import { raw, t } from './i18n.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export class GameUI {
  /** app: { stage, send, me, meta, hexOf, chat, exit(), again() } */
  constructor(app, start) {
    this.app = app;
    this.info = start;
    this.door = start.door;
    this.over = false;
    this.duo = start.mode === 'multi';
    this.crowd = start.players.length > 3; // ko'pchilikda alohida chiplar o'rniga umumiy hisob
    this.build();
    addEventListener('keydown', (this.onKey = (e) => this.key(e)));
    const tick = () => { if (this.dead) return; this.tick(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  destroy() { this.dead = true; removeEventListener('keydown', this.onKey); this.dialog?.close(); }

  // ---------- Tuzilish ----------
  build() {
    const { app, info } = this;
    this.pips = h('div.pips', { 'aria-hidden': 'true' }, Array.from({ length: info.totalDoors }, () => h('i')));
    this.doorLabel = h('strong', {});
    this.teamEls = new Map(info.players.map((p) => [p.id, this.playerChip(p)]));
    const soundBtn = h('button.icon-btn', { type: 'button', 'aria-label': "Ovozni yoqish yoki o'chirish", onclick: () => { toggleMute(); soundBtn.replaceChildren(icon(isMuted() ? 'mute' : 'sound')); } }, icon(isMuted() ? 'mute' : 'sound'));

    this.hud = h('div.hud', {},
      h('div.door-count', {}, this.doorLabel, this.pips),
      h('div.team', {}, this.crowd ? [this.teamEls.get(app.me.id).el, this.count = h('div.chip.count')] : [...this.teamEls.values()].map((t) => t.el)),
      h('div.hud-btns', {}, fullscreenButton(), soundBtn, h('button.icon-btn', { type: 'button', 'aria-label': "O'yindan chiqish", onclick: () => this.askExit() }, icon('exit'))));

    // Maxluq va personaj orasidagi masofani ko'rsatuvchi yo'lak
    this.fill = h('div.chase-fill');
    this.runner = h('div.chase-monster', { 'aria-hidden': 'true' });
    this.secs = h('div.secs', { role: 'timer', 'aria-label': 'Qolgan soniyalar' }, '25');
    this.chase = h('div.chase', {}, h('div.chase-track', {}, this.fill, this.runner, avatar(app.hexOf(app.me.id), 30)), this.secs);

    this.qText = h('h2.q-text', {}, "Tayyor turing! Birinchi eshik yaqinlashmoqda.");
    this.answers = LETTERS.map((l, i) => h('button.answer', { type: 'button', disabled: true, onclick: () => this.choose(i) }, h('b', {}, l), h('span', {}, '')));
    this.note = h('p.note', { 'aria-live': 'polite' });
    this.tools = h('div.tools', {});
    if (this.duo) {
      this.helpBtn = h('button.btn.help-btn', { type: 'button', disabled: true, onclick: () => { app.send('chat:help'); this.helpBtn.disabled = true; this.say('Savolingiz chatga yuborildi.'); } }, "Yordam so'rash");
      this.badge = h('span.badge', { hidden: true });
      this.tools.append(this.helpBtn, h('button.btn.chat-toggle', { type: 'button', onclick: () => app.chat.toggle() }, icon('chat'), 'Chat', this.badge));
      app.chat.onUnread = (n) => { this.badge.hidden = !n; this.badge.textContent = n; };
    }
    this.panel = h('section.panel', {}, this.chase, this.qText, h('div.answers', {}, this.answers), h('div.panel-foot', {}, this.note, this.tools));
    this.el = h('div.game', { class: `game${this.duo ? ' duo' : ''}` }, this.hud, this.panel, this.duo && app.chat.el);
    this.panel.classList.add('waiting');
    this.setDoor(this.door);
    this.answeredIds = new Set(info.players.filter((p) => p.answered).map((p) => p.id));
    this.goneIds = new Set();
    this.updateCount();
  }

  get rest() { return this.info.players.length - this.goneIds.size; }
  updateCount() { if (this.count) this.count.textContent = t(`Javob berdi: ${this.answeredIds.size}/${this.rest}`); }
  /** Panel ostidagi izoh. Har gap alohida tarjima qilinadi. */
  say(...parts) { this.note.textContent = parts.filter(Boolean).map(t).join(' '); }
  waitNote() {
    if (this.rest < 2 || this.answeredIds.size >= this.rest) return '';
    return this.info.players.length === 2 ? "Do'stingizning javobi kutilmoqda." : 'Boshqalarning javobi kutilmoqda.';
  }

  playerChip(p) {
    const score = h('span.score', {}, num(p.score));
    const el = h('div.chip', {}, avatar(this.app.hexOf(p.id), 24), h('span.name', {}, p.id === this.app.me.id && this.duo ? 'Siz' : raw(p.username)), score, h('span.tick', {}, icon('check')));
    el.classList.toggle('done', p.answered);
    return { el, score };
  }

  setDoor(n) {
    this.door = n;
    this.doorLabel.textContent = t(`Eshik ${n}/${this.info.totalDoors}`);
    [...this.pips.children].forEach((p, i) => { p.className = i < n - 1 ? 'open' : i === n - 1 ? 'now' : ''; });
  }

  // ---------- Server xabarlari ----------
  onDoor({ door, question, answerMs, remainingMs = answerMs }, answered = false) {
    this.setDoor(door);
    this.deadline = performance.now() + remainingMs;
    this.total = answerMs;
    this.lastSec = null;
    this.answered = answered;
    this.qText.textContent = question.text;
    this.note.textContent = '';
    this.answers.forEach((b, i) => { b.className = 'answer'; b.disabled = answered; b.lastChild.textContent = question.options[i]; });
    this.answers[0].parentNode.classList.toggle('long', question.options.some((o) => o.length > 28));
    this.panel.classList.remove('waiting', 'solved');
    this.panel.classList.add('fresh'); setTimeout(() => this.panel.classList.remove('fresh'), 350);
    if (this.helpBtn) this.helpBtn.disabled = answered || this.alone;
    if (!answered) { this.answeredIds.clear(); this.teamEls.forEach((t) => t.el.classList.remove('done')); }
    this.updateCount();
    this.app.stage.chase(door, remainingMs, answerMs);
  }

  choose(i) {
    if (this.answered || this.over || !this.deadline || this.answers[i].disabled) return;
    this.answered = true; this.picked = i;
    sound.click();
    this.answers.forEach((b) => { b.disabled = true; });
    this.answers[i].classList.add('picked');
    this.app.send('game:answer', { door: this.door, index: i });
  }

  onCorrect({ userId, gained, score, door }) {
    const t = this.teamEls.get(userId);
    t.score.textContent = num(score); t.el.classList.add('done');
    this.answeredIds.add(userId); this.updateCount();
    this.app.stage.breakLock(userId, door);
    if (userId === this.app.me.id || !this.crowd) sound.correct();
    if (userId !== this.app.me.id) return;
    this.answers[this.picked]?.classList.add('right');
    this.panel.classList.add('solved');
    this.say(`To'g'ri! +${gained} ball.`, this.waitNote());
    if (this.helpBtn) this.helpBtn.disabled = true;
  }

  onOpen({ door, last, walkMs }) {
    this.deadline = null;
    this.panel.classList.add('waiting');
    this.runner.style.left = '0%'; this.fill.style.width = '0%'; this.secs.textContent = '✓'; this.chase.dataset.level = '';
    setTimeout(sound.door, 400);
    if (!last) { this.app.stage.openAndRun(door, walkMs); this.say("Eshik ochildi, keyingisiga yuguryapmiz!"); }
  }

  onPlayerLeft({ userId, caught }) {
    this.goneIds.add(userId); this.answeredIds.delete(userId); this.updateCount();
    this.alone = this.rest < 2;
    this.app.stage.playerGone(userId);
    this.teamEls.get(userId).el.classList.add('gone');
    const { username } = this.info.players.find((p) => p.id === userId);
    this.say(`${username} ${caught ? 'tutildi' : "o'yindan chiqdi"}.`, this.alone ? "Endi yolg'iz davom etasiz." : `Yana ${this.rest} kishi qoldi.`);
    if (this.helpBtn && this.alone) this.helpBtn.disabled = true;
  }

  onOver(r) {
    this.over = true; this.deadline = null;
    if (this.helpBtn) this.helpBtn.disabled = true;
    this.answers.forEach((b) => { b.disabled = true; });
    if (r.reason === 'win') {
      this.app.stage.victory(r.door, () => this.showResult(r)); sound.win();
      return;
    }
    if (r.culpritId === this.app.me.id && r.reveal) {
      if (r.chosen !== null) this.answers[r.chosen].classList.add('wrong');
      this.answers[r.reveal.correct].classList.add('right');
    }
    this.note.textContent = '';
    this.secs.textContent = '0'; this.runner.style.left = '100%'; this.fill.style.width = '100%'; this.chase.dataset.level = 'hot';
    this.app.stage.caught(this.info.catchOne ? [r.culpritId] : this.info.players.map((p) => p.id), () => this.showResult(r));
    sound.wrong(); sound.roar();
  }

  // ---------- Yakun ----------
  showResult(r) {
    if (this.dead) return;
    const { app } = this, won = r.reason === 'win';
    const mine = r.players.find((p) => p.id === app.me.id), culprit = r.players.find((p) => p.id === r.culpritId);
    const own = r.culpritId === app.me.id;
    const who = own ? 'Siz' : culprit?.username;
    const why = won ? `Barcha ${this.info.totalDoors} ta eshik ochildi. Mukofot: +${r.bonus} ball.`
      : r.reason === 'timeout' ? (own ? '25 soniya tugadi va maxluq sizga yetib oldi.' : `${who} ulgurmadi: 25 soniya tugadi.`)
        : own ? "Javob noto'g'ri edi va maxluq sizga yetib oldi." : `${who} noto'g'ri javob berdi va maxluq yetib oldi.`;
    app.chat?.toggle(false);
    this.dialog = h('dialog.card.result', { class: `card result ${won ? 'won' : 'lost'}` },
      h('p.result-kicker', {}, won ? "G'ALABA!" : 'GAME OVER'),
      h('h2', {}, won ? 'Stansiyadan qochib chiqdingiz!' : 'Maxluq tutib oldi'),
      h('p', {}, why),
      r.reveal && h('div.reveal', {}, h('span', {}, raw(r.reveal.text)), h('strong', {}, "To'g'ri javob:", raw(` ${LETTERS[r.reveal.correct]}) ${r.reveal.options[r.reveal.correct]}`))),
      h('div.result-players', {}, r.players.map((p) => h('div.result-player', {}, avatar(app.hexOf(p.id), 44),
        h('div', {}, h('b', {}, raw(p.username)), h('span', {}, `${p.doors} ta eshik`)), h('strong', {}, `${num(p.score)} ball`)))),
      !mine.doors && h('p.small', {}, "Birorta ham eshik ochilmagani uchun bu o'yin reytingga yozilmadi."),
      h('div.row', {},
        h('button.btn.primary', { type: 'button', onclick: () => { this.dialog.close(); app.again(); } }, this.duo ? 'Serverga qaytish' : won ? "Yana 20 ta eshik" : "Qayta o'ynash"),
        h('button.btn', { type: 'button', onclick: () => { this.dialog.close(); app.exit(); } }, 'Bosh menyu')));
    this.dialog.addEventListener('cancel', (e) => e.preventDefault());
    document.body.append(this.dialog);
    this.dialog.addEventListener('close', () => this.dialog.remove());
    this.dialog.showModal();
  }

  askExit() {
    if (this.over) return this.app.exit();
    confirmBox("O'yindan chiqasizmi?", "Vaqt to'xtamaydi! Chiqsangiz, shu paytgacha to'plagan balingiz saqlanadi.", 'Ha, chiqaman', () => this.app.exit());
  }

  // ---------- Har kadr va klaviatura ----------
  tick() {
    if (!this.deadline) return;
    const left = Math.max(0, this.deadline - performance.now()), k = 1 - left / this.total;
    this.runner.style.left = `${k * 100}%`; this.fill.style.width = `${k * 100}%`;
    const sec = Math.ceil(left / 1000);
    if (sec === this.lastSec) return;
    this.lastSec = sec;
    this.secs.textContent = sec;
    this.chase.dataset.level = sec <= 8 ? 'hot' : sec <= 15 ? 'warm' : '';
    if (sec <= 8 && sec > 0) sound.heart();
  }

  key(e) {
    if (e.target.matches('input, textarea') || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const i = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[e.key.toLowerCase()];
    if (i !== undefined) this.choose(i);
  }
}
