/** REST yo'llari. Kompyuterdagi server (app.js) ham, internetdagi server (cloud/worker.js) ham shularni ishlatadi. */
import { mountAuth } from './auth.js';
import { COLORS, DIFFICULTIES } from './config.js';
import { SUBJECTS } from './questions/index.js';

export function mountRoutes(app, db, settings, { desktop = () => false } = {}) {
  const { requireUser } = mountAuth(app, db);

  app.get('/api/meta', (req, res) => {
    res.json({
      subjects: SUBJECTS.map(({ id, name }) => ({ id, name })),
      difficulties: DIFFICULTIES,
      colors: COLORS,
      doors: settings.doorsPerStage,
      desktop: desktop(req),
    });
  });

  app.get('/api/leaderboard', requireUser, (req, res) => {
    const subject = SUBJECTS.some((s) => s.id === req.query.subject) ? req.query.subject : '';
    res.json(db.leaderboard(subject, req.user.id));
  });
}
