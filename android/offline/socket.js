/** Socket.io o'rnida: server/game/Game.js ni to'g'ridan-to'g'ri shu qurilmada ishlatadi. */
import { config } from '../../server/config.js';
import { Game } from '../../server/game/Game.js';
import { localize } from '../../server/questions/i18n/index.js';
import { createSource } from '../../server/questions/index.js';
import { store } from './store.js';

export function io({ auth }) {
  const handlers = {};
  const fire = (event, data) => setTimeout(() => handlers[event]?.forEach((fn) => fn(data)));
  let game = null;
  const quit = () => { const g = game; game = null; if (g) g.leave(g.players[0].id); };

  const actions = {
    'solo:start'({ subject, difficulty }) {
      quit();
      const u = store.user();
      const mine = new Game({
        players: [u], subject, difficulty, settings: config, source: createSource(store, subject, difficulty),
        localize: (question) => localize(question, auth.lang),
        send: (_, event, data) => { if (game === mine) fire(event, structuredClone(data)); },
        onPlayerEnd(p, won) {
          if (p.doors) { store.data.results.push({ userId: p.id, subject, difficulty, doors: p.doors, score: p.score, won }); store.save(); }
        },
      });
      game = mine;
      game.start();
    },
    'game:answer': ({ door, index }) => game?.answer(game.players[0].id, door, index),
    leave: quit,
  };
  fire('connect'); fire('game:none');
  return {
    on(event, fn) { (handlers[event] ??= []).push(fn); },
    emit(event, data) { actions[event]?.(data); },
    disconnect: quit,
  };
}
