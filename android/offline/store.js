/** Internetsiz rejim xotirasi: akkaunt, natija va ko'rilgan savollar shu qurilmada turadi. */
const KEY = 'ld-offline';
const data = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? { users: [], current: null, results: [], seen: {} };
const save = () => localStorage.setItem(KEY, JSON.stringify(data));

export const store = {
  data, save,
  user: () => data.users.find((u) => u.id === data.current) ?? null,
  seenKeys: (id) => new Set(data.seen[id] ?? []),
  markSeen(id, key) { (data.seen[id] ??= []).push(key); save(); },
  ranking(subject) {
    const rows = data.users.map((u) => {
      const rs = data.results.filter((r) => r.userId === u.id && (!subject || r.subject === subject));
      const sum = (k) => rs.reduce((n, r) => n + Number(r[k]), 0);
      return { id: u.id, username: u.username, color: u.color, score: sum('score'), doors: sum('doors'), wins: sum('won'), games: rs.length };
    }).filter((r) => r.games).sort((a, b) => b.score - a.score);
    rows.forEach((r) => { r.place = rows.findIndex((x) => x.score === r.score) + 1; });
    return rows;
  },
};
