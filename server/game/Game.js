/**
 * Bitta o'yin mantig'i: bitta yoki istalgancha o'yinchi. Barcha qoidalar shu yerda:
 * vaqt, javobni tekshirish va ball serverda hisoblanadi, mijozga to'g'ri
 * javob oldindan yuborilmaydi.
 *
 * Bosqichlar:  walking -> question -> walking -> ... -> over
 *
 * Tutilish qoidasi: ikki kishilik o'yinda bittasi xato qilsa yoki ulgurmasa,
 * maxluq ikkalasini ham tutadi. Uch va undan ko'p kishi boshlagan o'yinda faqat
 * o'sha o'yinchi tutiladi, qolganlar oxirigacha davom etadi.
 *
 * Tashqi dunyo bilan aloqa: `send(userId, event, data)`,
 * `onPlayerEnd(player, won)` (har o'yinchi uchun bir marta) va `onEnd()`.
 */
export class Game {
  constructor({ players, subject, difficulty, settings, source, send, onPlayerEnd, onEnd = () => {} }) {
    Object.assign(this, { subject, difficulty, settings, source, send, onPlayerEnd, onEnd });
    this.players = players.map((p) => ({
      id: p.id, username: p.username, color: p.color,
      online: true, left: false,
      question: null, answered: false, score: 0, doors: 0,
    }));
    this.mode = players.length > 1 ? 'multi' : 'solo';
    this.catchOne = players.length > 2;
    this.door = 0;
    this.phase = 'idle';
    this.timer = null;
    this.phaseEndsAt = 0;
  }

  get active() { return this.players.filter((p) => !p.left); }
  player(userId) { return this.players.find((p) => p.id === userId); }

  broadcast(event, data) {
    for (const p of this.active) this.send(p.id, event, data);
  }

  schedule(ms, fn) {
    clearTimeout(this.timer);
    this.phaseEndsAt = Date.now() + ms;
    this.timer = setTimeout(fn, ms);
  }

  start() {
    this.phase = 'walking';
    for (const p of this.players) this.send(p.id, 'game:start', this.snapshot(p));
    this.schedule(this.settings.introMs, () => this.beginDoor());
  }

  /** O'yinning to'liq holati: boshlanishda va qayta ulanganda yuboriladi. */
  snapshot(p) {
    return {
      mode: this.mode, catchOne: this.catchOne, subject: this.subject, difficulty: this.difficulty,
      totalDoors: this.settings.doorsPerStage, answerMs: this.settings.answerMs,
      door: Math.max(1, this.door), phase: this.phase,
      remainingMs: Math.max(0, this.phaseEndsAt - Date.now()),
      players: this.players.map(({ id, username, color, score, answered, left }) =>
        ({ id, username, color, score, answered, left })),
      question: this.phase === 'question' ? publicQuestion(p.question) : null,
    };
  }

  beginDoor() {
    this.door++;
    this.phase = 'question';
    // Bir eshikda hammaga har xil savol: berilganlari `taken` ga yig'iladi.
    const taken = new Set();
    for (const p of this.active) {
      p.answered = false;
      p.question = this.source.next(p.id, taken);
      taken.add(p.question.key);
    }
    this.schedule(this.settings.answerMs, () => this.timeUp());
    for (const p of this.active) {
      this.send(p.id, 'game:door', {
        door: this.door, answerMs: this.settings.answerMs, question: publicQuestion(p.question),
      });
    }
  }

  answer(userId, door, index) {
    const p = this.player(userId);
    if (!p || p.left || this.phase !== 'question' || door !== this.door || p.answered) return;
    if (!Number.isInteger(index) || index < 0 || index > 3) return;

    if (index !== p.question.correct) return this.fail(p, 'wrong', index);

    p.answered = true;
    p.doors++;
    const left = Math.max(0, this.phaseEndsAt - Date.now());
    const gained = this.settings.baseScore[this.difficulty] + Math.floor(left / 1000);
    p.score += gained;
    this.broadcast('game:correct', { userId, door, gained, score: p.score });
    this.openIfReady();
  }

  /** Eshik faqat barcha faol o'yinchilar to'g'ri javob bergach ochiladi. */
  openIfReady() {
    if (this.phase !== 'question' || !this.active.length || !this.active.every((p) => p.answered)) return;
    const last = this.door >= this.settings.doorsPerStage;
    this.phase = 'walking';
    this.broadcast('game:open', { door: this.door, last, walkMs: this.settings.walkMs });
    if (last) return this.end('win');
    this.schedule(this.settings.walkMs, () => this.beginDoor());
  }

  timeUp() {
    const late = this.active.filter((p) => !p.answered);
    if (this.catchOne) late.forEach((p) => this.fail(p, 'timeout'));
    else this.fail(late[0], 'timeout');
  }

  /** O'yinchi xato qildi yoki ulgurmadi. */
  fail(p, reason, chosen = null) {
    if (!this.catchOne || this.active.length === 1) return this.end(reason, p, chosen);
    this.send(p.id, 'game:over', this.result(reason, p, chosen));
    this.remove(p, true);
  }

  end(reason, culprit = null, chosen = null) {
    if (this.phase === 'over') return;
    clearTimeout(this.timer);
    this.phase = 'over';
    const won = reason === 'win', still = this.active;
    if (won) for (const p of still) p.score += this.settings.winBonus[this.difficulty];
    this.broadcast('game:over', this.result(reason, culprit, chosen));
    for (const p of still) this.onPlayerEnd(p, won);
    this.onEnd();
  }

  result(reason, culprit, chosen) {
    return {
      reason, door: this.door, culpritId: culprit?.id ?? null, chosen,
      // Xato qilingan savolning to'g'ri javobi: faqat o'yin tugagach ko'rsatiladi.
      reveal: culprit?.question
        ? { text: culprit.question.text, options: culprit.question.options, correct: culprit.question.correct }
        : null,
      players: this.players.map(({ id, username, color, score, doors, left }) =>
        ({ id, username, color, score, doors, left })).sort((a, b) => b.score - a.score),
      bonus: reason === 'win' ? this.settings.winBonus[this.difficulty] : 0,
    };
  }

  /** O'yinchi o'yindan chiqadi, qolganlar uchun o'yin davom etadi. */
  remove(p, caught) {
    p.left = true;
    this.onPlayerEnd(p, false);
    this.broadcast('game:player-left', { userId: p.id, caught });
    this.openIfReady();
  }

  leave(userId) {
    const p = this.player(userId);
    if (!p || p.left || this.phase === 'over') return;
    if (this.active.length === 1) this.end('quit', p);
    else this.remove(p, false);
  }
}

const publicQuestion = (q) => q && { text: q.text, options: q.options };
