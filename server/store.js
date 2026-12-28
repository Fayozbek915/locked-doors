/**
 * Jadvallar va so'rovlar. `db` ga faqat ikki narsa kerak: `exec(sql)` va
 * `prepare(sql)` (run, get, all). Kompyuterda bu node:sqlite (db.js),
 * internetda Durable Object ichidagi SQLite (cloud/worker.js).
 */
export function createStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY,
      username   TEXT NOT NULL,
      name_key   TEXT NOT NULL UNIQUE,      -- kichik harfdagi nom: "Ali" va "ali" bitta odam
      pass_hash  TEXT NOT NULL,
      color      TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS results (
      id         INTEGER PRIMARY KEY,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode       TEXT NOT NULL,             -- 'solo' | 'multi'
      subject    TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      doors      INTEGER NOT NULL,          -- ochilgan eshiklar
      score      INTEGER NOT NULL,
      won        INTEGER NOT NULL,
      played_at  INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS results_user ON results(user_id);
    CREATE INDEX IF NOT EXISTS results_subject ON results(subject);

    -- O'yinchi ko'rgan savollar: takrorlanmaslik shu jadval orqali ta'minlanadi.
    CREATE TABLE IF NOT EXISTS seen (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      qkey    TEXT NOT NULL,
      PRIMARY KEY (user_id, qkey)
    ) WITHOUT ROWID;
  `);

  const st = {
    userByKey: db.prepare('SELECT * FROM users WHERE name_key = ?'),
    userById: db.prepare('SELECT * FROM users WHERE id = ?'),
    addUser: db.prepare('INSERT INTO users (username, name_key, pass_hash, color, created_at) VALUES (?,?,?,?,?) RETURNING *'),
    setColor: db.prepare('UPDATE users SET color = ? WHERE id = ?'),
    addSession: db.prepare('INSERT INTO sessions VALUES (?,?,?)'),
    session: db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?'),
    dropSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    purge: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
    addResult: db.prepare('INSERT INTO results (user_id, mode, subject, difficulty, doors, score, won, played_at) VALUES (?,?,?,?,?,?,?,?)'),
    seen: db.prepare('SELECT qkey FROM seen WHERE user_id = ?'),
    addSeen: db.prepare('INSERT OR IGNORE INTO seen VALUES (?,?)'),
    // subject = '' bo'lsa barcha fanlar bo'yicha umumiy reyting
    ranking: db.prepare(`
      SELECT u.id, u.username, u.color,
             SUM(r.score) AS score, SUM(r.doors) AS doors, SUM(r.won) AS wins, COUNT(*) AS games,
             RANK() OVER (ORDER BY SUM(r.score) DESC) AS place
      FROM results r JOIN users u ON u.id = r.user_id
      WHERE (?1 = '' OR r.subject = ?1)
      GROUP BY u.id ORDER BY place, u.username`),
  };

  st.purge.run(Date.now());

  return {
    findUserByName: (name) => st.userByKey.get(name.toLowerCase()),
    findUser: (id) => st.userById.get(id),
    createUser(username, passHash, color) {
      return st.addUser.get(username, username.toLowerCase(), passHash, color, Date.now());
    },
    setColor: (id, color) => st.setColor.run(color, id),
    addSession: (hash, userId, expires) => st.addSession.run(hash, userId, expires),
    userBySession: (hash) => st.session.get(hash, Date.now()),
    dropSession: (hash) => st.dropSession.run(hash),
    saveResult: (r) =>
      st.addResult.run(r.userId, r.mode, r.subject, r.difficulty, r.doors, r.score, r.won ? 1 : 0, Date.now()),
    seenKeys: (userId) => new Set(st.seen.all(userId).map((r) => r.qkey)),
    markSeen: (userId, key) => st.addSeen.run(userId, key),
    /** Eng yuqori `limit` o'rin va so'ragan o'yinchining o'z o'rni. */
    leaderboard(subject = '', userId = null, limit = 50) {
      const all = st.ranking.all(subject);
      return { top: all.slice(0, limit), me: all.find((r) => r.id === userId) ?? null, total: all.length };
    },
  };
}
