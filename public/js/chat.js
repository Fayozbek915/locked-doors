/** Xona chati. Bitta nusxa kutish xonasida ham, o'yin ichida ham ishlatiladi. */
import { sound } from './audio.js';
import { h, icon, toast } from './dom.js';
import { raw, t } from './i18n.js';

export class Chat {
  constructor({ send, myId, colorOf }) {
    this.send = send; this.myId = myId; this.colorOf = colorOf;
    this.unread = 0; this.onUnread = null;
    this.list = h('div.chat-list', { role: 'log', 'aria-live': 'polite' }, h('p.chat-empty', {}, "Do'stingizga yozing. O'yinda savol qiyin bo'lsa, shu yerda yordam so'raysiz."));
    this.input = h('input', { type: 'text', maxlength: 200, placeholder: 'Xabar yozing', 'aria-label': 'Xabar', autocomplete: 'off', enterkeyhint: 'send' });
    this.closeBtn = h('button.icon-btn.chat-close', { type: 'button', 'aria-label': 'Chatni yopish', onclick: () => this.toggle(false) }, icon('close'));
    this.el = h('section.chat.card', { 'aria-label': 'Chat' },
      h('header', {}, h('h2', {}, 'Chat'), this.closeBtn),
      this.list,
      h('form', { onsubmit: (e) => { e.preventDefault(); this.submit(this.input.value); this.input.value = ''; } },
        this.input, h('button.btn.primary', { type: 'submit', 'aria-label': 'Yuborish' }, icon('send'))));
  }

  submit(text) { if (text.trim()) this.send('chat:send', { text: text.trim() }); }

  /** Telefonda chat pastdan chiqadigan oyna bo'ladi. */
  toggle(open = !this.el.classList.contains('open')) {
    this.el.classList.toggle('open', open);
    if (open) { document.querySelectorAll('.toast[data-kind=chat]').forEach((el) => el.remove()); this.setUnread(0); this.list.scrollTop = this.list.scrollHeight; }
  }
  get visible() { return getComputedStyle(this.el).visibility !== 'hidden' && this.el.isConnected; }
  setUnread(n) { this.unread = n; this.onUnread?.(n); }

  add(m) {
    this.list.querySelector('.chat-empty')?.remove();
    if (m.system) this.list.append(h('p.chat-system', {}, m.text));
    else {
      const mine = m.userId === this.myId;
      const bubble = h('div.msg', { class: `msg${mine ? ' mine' : ''}${m.help ? ' help' : ''}`, style: { '--c': this.colorOf(m.userId) } },
        h('b', {}, mine ? 'Siz' : raw(m.username)));
      if (m.help) {
        bubble.append(h('p', {}, `Yordam kerak! ${m.door}-eshik savoli:`), h('p.q', {}, raw(m.help.text)), h('ul', {}, m.help.options.map((o) => h('li', {}, raw(o)))));
        if (!mine) {
          bubble.append(h('div.quick', {}, ['A', 'B', 'C', 'D'].map((l, i) =>
            h('button', { type: 'button', 'aria-label': `Javob ${l}`, onclick: () => this.submit(t(`Menimcha ${m.help.options[i]}`)) }, l))));
        }
      } else bubble.append(h('p', {}, raw(m.text)));
      this.list.append(bubble);
      if (!mine) {
        sound.message();
        if (!this.visible) {
          this.setUnread(this.unread + 1);
          toast(raw(`${m.username}: ${m.help ? t('yordam kerak! Chatni oching.') : m.text}`), 'chat');
        }
      }
    }
    while (this.list.childElementCount > 80) this.list.firstElementChild.remove();
    this.list.scrollTop = this.list.scrollHeight;
  }
}
