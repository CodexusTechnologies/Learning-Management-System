import { Router } from 'express';
import { db } from '../db/index.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { handle, HttpError } from '../utils/http.js';
import { courseProgress } from '../services/engagement.js';
import { COURSE_SUMMARY_SQL, shapeCourse } from './courses.js';

const router = Router();

function lastDays(n) {
  return Array.from({ length: n }, (_, i) => new Date(Date.now() - (n - 1 - i) * 86400000).toISOString().slice(0, 10));
}

function myCourses(userId) {
  const rows = db.all(`${COURSE_SUMMARY_SQL} JOIN enrollments en ON en.course_id = c.id AND en.user_id = ?
                        ORDER BY en.enrolled_at DESC`, userId);
  return rows.map((row) => {
    const enrollment = db.get('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', userId, row.id);
    return {
      ...shapeCourse(row),
      progress: courseProgress(userId, row.id),
      enrolledAt: enrollment.enrolled_at,
      completedAt: enrollment.completed_at,
      lastLessonId: enrollment.last_lesson_id,
    };
  });
}

router.get('/me/courses', requireAuth, handle((req, res) => {
  res.json({ courses: myCourses(req.user.id) });
}));

router.get('/me/dashboard', requireAuth, handle((req, res) => {
  const uid = req.user.id;
  const courses = myCourses(uid);
  const user = db.get('SELECT xp, streak FROM users WHERE id = ?', uid);
  const days = lastDays(7);
  const activityRows = db.all(`SELECT date(created_at) AS d, SUM(xp) AS xp, COUNT(*) AS events FROM activity
                               WHERE user_id = ? AND date(created_at) >= ? GROUP BY d`, uid, days[0]);
  const weekly = days.map((d) => {
    const hit = activityRows.find((r) => r.d === d);
    return { date: d, xp: hit?.xp || 0, events: hit?.events || 0 };
  });
  const minutes = db.get(`SELECT COALESCE(SUM(l.duration_min), 0) AS m FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.user_id = ?`, uid).m;
  const rank = db.get("SELECT COUNT(*) + 1 AS r FROM users WHERE role = 'student' AND xp > ?", user.xp).r;
  const recent = db.all(`
    SELECT a.type, a.xp, a.created_at, a.meta FROM activity a WHERE a.user_id = ? ORDER BY a.id DESC LIMIT 8`, uid)
    .map((a) => ({ type: a.type, xp: a.xp, createdAt: a.created_at, meta: JSON.parse(a.meta || '{}') }));
  const enrolledIds = courses.map((c) => c.id);
  const recommended = db.all(`${COURSE_SUMMARY_SQL} WHERE c.status = 'published' ${enrolledIds.length ? `AND c.id NOT IN (${enrolledIds.map(() => '?').join(',')})` : ''}
                               ORDER BY c.featured DESC, student_count DESC LIMIT 4`, ...enrolledIds).map(shapeCourse);
  const announcements = db.all(`
    SELECT a.id, a.title, a.body, a.created_at, u.name AS author, c.title AS course_title, c.slug AS course_slug
    FROM announcements a JOIN users u ON u.id = a.author_id LEFT JOIN courses c ON c.id = a.course_id
    WHERE a.course_id IS NULL OR a.course_id IN (SELECT course_id FROM enrollments WHERE user_id = ?)
    ORDER BY a.created_at DESC LIMIT 5`, uid);
  const badges = db.all(`SELECT b.* FROM user_badges ub JOIN badges b ON b.id = ub.badge_id WHERE ub.user_id = ? ORDER BY ub.earned_at DESC`, uid);
  const pendingQuizzes = db.all(`
    SELECT l.id, l.title, c.title AS course_title, c.slug FROM lessons l
    JOIN enrollments e ON e.course_id = l.course_id AND e.user_id = ?
    JOIN courses c ON c.id = l.course_id
    WHERE l.type IN ('quiz', 'assignment') AND l.id NOT IN (SELECT lesson_id FROM lesson_progress WHERE user_id = ?)
    ORDER BY e.enrolled_at DESC, l.position LIMIT 5`, uid, uid);

  res.json({
    stats: {
      enrolled: courses.length,
      completed: courses.filter((c) => c.completedAt).length,
      inProgress: courses.filter((c) => !c.completedAt && c.progress.done > 0).length,
      certificates: db.get('SELECT COUNT(*) n FROM certificates WHERE user_id = ?', uid).n,
      xp: user.xp,
      streak: user.streak,
      minutesLearned: minutes,
      rank,
    },
    weekly,
    courses,
    recent,
    recommended,
    announcements: announcements.map((a) => ({ id: a.id, title: a.title, body: a.body, author: a.author, createdAt: a.created_at, course: a.course_title ? { title: a.course_title, slug: a.course_slug } : null })),
    badges: badges.map((b) => ({ code: b.code, name: b.name, icon: b.icon, description: b.description })),
    upNext: pendingQuizzes.map((p) => ({ lessonId: p.id, title: p.title, courseTitle: p.course_title, courseSlug: p.slug })),
  });
}));

router.get('/me/badges', requireAuth, handle((req, res) => {
  const rows = db.all(`SELECT b.*, ub.earned_at FROM badges b LEFT JOIN user_badges ub ON ub.badge_id = b.id AND ub.user_id = ? ORDER BY b.id`, req.user.id);
  res.json({ badges: rows.map((b) => ({ code: b.code, name: b.name, description: b.description, icon: b.icon, xpReward: b.xp_reward, earnedAt: b.earned_at })) });
}));

router.get('/me/certificates', requireAuth, handle((req, res) => {
  const rows = db.all(`SELECT ct.code, ct.issued_at, c.title, c.slug, c.cover_hue, c.cover_icon, u.name AS instructor
                       FROM certificates ct JOIN courses c ON c.id = ct.course_id JOIN users u ON u.id = c.instructor_id
                       WHERE ct.user_id = ? ORDER BY ct.issued_at DESC`, req.user.id);
  res.json({ certificates: rows.map((r) => ({ code: r.code, issuedAt: r.issued_at, course: { title: r.title, slug: r.slug, coverHue: r.cover_hue, coverIcon: r.cover_icon }, instructor: r.instructor })) });
}));

/** Public certificate verification, anyone with the code can confirm authenticity. */
router.get('/certificates/:code', handle((req, res) => {
  const r = db.get(`SELECT ct.code, ct.issued_at, s.name AS learner, c.title, c.slug, c.level,
                       (SELECT COALESCE(SUM(duration_min),0) FROM lessons WHERE course_id = c.id) AS minutes,
                       u.name AS instructor
                    FROM certificates ct JOIN users s ON s.id = ct.user_id JOIN courses c ON c.id = ct.course_id
                    JOIN users u ON u.id = c.instructor_id WHERE ct.code = ?`, req.params.code.toUpperCase());
  if (!r) throw new HttpError(404, 'No certificate matches this code');
  res.json({ certificate: { code: r.code, issuedAt: r.issued_at, learner: r.learner, course: { title: r.title, slug: r.slug, level: r.level, hours: Math.max(1, Math.round(r.minutes / 60)) }, instructor: r.instructor, valid: true } });
}));

router.get('/leaderboard', optionalAuth, handle((req, res) => {
  const period = req.query.period === 'week' ? 'week' : 'all';
  const rows = period === 'week'
    ? db.all(`SELECT u.id, u.name, u.avatar_color, u.headline, u.streak, COALESCE(SUM(a.xp), 0) AS xp,
                (SELECT COUNT(*) FROM certificates WHERE user_id = u.id) AS certs,
                (SELECT COUNT(*) FROM user_badges WHERE user_id = u.id) AS badges
              FROM users u LEFT JOIN activity a ON a.user_id = u.id AND a.created_at >= datetime('now', '-7 days')
              WHERE u.role = 'student' AND u.status = 'active' GROUP BY u.id ORDER BY xp DESC, u.id LIMIT 50`)
    : db.all(`SELECT u.id, u.name, u.avatar_color, u.headline, u.streak, u.xp,
                (SELECT COUNT(*) FROM certificates WHERE user_id = u.id) AS certs,
                (SELECT COUNT(*) FROM user_badges WHERE user_id = u.id) AS badges
              FROM users u WHERE u.role = 'student' AND u.status = 'active' ORDER BY u.xp DESC, u.id LIMIT 50`);
  res.json({
    period,
    leaders: rows.map((r, i) => ({ rank: i + 1, id: r.id, name: r.name, avatarColor: r.avatar_color, headline: r.headline, xp: r.xp, streak: r.streak, certificates: r.certs, badges: r.badges, isMe: req.user?.id === r.id })),
  });
}));

router.get('/notifications', requireAuth, handle((req, res) => {
  const rows = db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 30', req.user.id);
  const unread = db.get('SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND is_read = 0', req.user.id).n;
  res.json({ unread, notifications: rows.map((n) => ({ id: n.id, title: n.title, body: n.body, link: n.link, read: !!n.is_read, createdAt: n.created_at })) });
}));

router.post('/notifications/read-all', requireAuth, handle((req, res) => {
  db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', req.user.id);
  res.json({ ok: true });
}));

export default router;
