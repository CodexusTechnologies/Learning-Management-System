import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { handle, HttpError, slugify, validate } from '../utils/http.js';
import { notify } from '../services/engagement.js';
import { COURSE_SUMMARY_SQL, shapeCourse } from './courses.js';

const router = Router();
router.use('/admin', requireAuth, requireRole('admin'));

const series = (days, rows, key = 'n') =>
  days.map((d) => ({ date: d, count: rows.find((r) => r.d === d)?.[key] || 0 }));

router.get('/admin/overview', handle((_req, res) => {
  const one = (sql) => db.get(sql).n;
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10));
  const signups = db.all('SELECT date(created_at) d, COUNT(*) n FROM users WHERE date(created_at) >= ? GROUP BY d', days[0]);
  const enrolls = db.all('SELECT date(enrolled_at) d, COUNT(*) n FROM enrollments WHERE date(enrolled_at) >= ? GROUP BY d', days[0]);
  const activeUsers = db.all('SELECT date(created_at) d, COUNT(DISTINCT user_id) n FROM activity WHERE date(created_at) >= ? GROUP BY d', days[0]);

  const byCategory = db.all(`SELECT cat.name, COUNT(e.id) AS enrollments, COALESCE(SUM(c.price), 0) AS revenue
    FROM categories cat LEFT JOIN courses c ON c.category_id = cat.id LEFT JOIN enrollments e ON e.course_id = c.id
    GROUP BY cat.id ORDER BY enrollments DESC`);
  const topCourses = db.all(`${COURSE_SUMMARY_SQL} WHERE c.status = 'published' ORDER BY student_count DESC LIMIT 5`).map(shapeCourse);
  const recentUsers = db.all('SELECT id, name, email, role, avatar_color, created_at FROM users ORDER BY id DESC LIMIT 6');
  const enrollments = one('SELECT COUNT(*) n FROM enrollments');
  const completed = one('SELECT COUNT(*) n FROM enrollments WHERE completed_at IS NOT NULL');

  res.json({
    stats: {
      users: one('SELECT COUNT(*) n FROM users'),
      students: one("SELECT COUNT(*) n FROM users WHERE role = 'student'"),
      instructors: one("SELECT COUNT(*) n FROM users WHERE role = 'instructor'"),
      courses: one('SELECT COUNT(*) n FROM courses'),
      published: one("SELECT COUNT(*) n FROM courses WHERE status = 'published'"),
      enrollments,
      completionRate: enrollments ? Math.round((completed / enrollments) * 100) : 0,
      certificates: one('SELECT COUNT(*) n FROM certificates'),
      revenue: db.get('SELECT COALESCE(SUM(c.price), 0) AS n FROM enrollments e JOIN courses c ON c.id = e.course_id').n,
      activeLearners7d: one("SELECT COUNT(DISTINCT user_id) n FROM activity WHERE created_at >= datetime('now', '-7 days')"),
      quizAttempts: one('SELECT COUNT(*) n FROM quiz_attempts'),
      avgQuizScore: db.get('SELECT ROUND(AVG(score * 100.0 / total)) AS n FROM quiz_attempts WHERE total > 0').n || 0,
    },
    trends: { signups: series(days, signups), enrollments: series(days, enrolls), activeUsers: series(days, activeUsers) },
    byCategory,
    topCourses,
    recentUsers: recentUsers.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, avatarColor: u.avatar_color, createdAt: u.created_at })),
  });
}));

router.get('/admin/users', handle((req, res) => {
  const { search = '', role = '' } = req.query;
  const where = ['1 = 1'];
  const args = [];
  if (search) { where.push('(name LIKE ? OR email LIKE ?)'); args.push(`%${search}%`, `%${search}%`); }
  if (role) { where.push('role = ?'); args.push(role); }
  const rows = db.all(`SELECT u.*, (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id) AS enrollments,
                         (SELECT COUNT(*) FROM courses WHERE instructor_id = u.id) AS courses
                       FROM users u WHERE ${where.join(' AND ')} ORDER BY u.id DESC LIMIT 500`, ...args);
  res.json({ users: rows.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, avatarColor: u.avatar_color, xp: u.xp, enrollments: u.enrollments, courses: u.courses, createdAt: u.created_at })) });
}));

router.patch('/admin/users/:id', handle((req, res) => {
  const user = db.get('SELECT * FROM users WHERE id = ?', req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  const d = validate(z.object({ role: z.enum(['student', 'instructor', 'admin']).optional(), status: z.enum(['active', 'suspended']).optional() }), req.body);
  if (user.id === req.user.id && (d.status === 'suspended' || (d.role && d.role !== 'admin'))) {
    throw new HttpError(400, 'You cannot demote or suspend your own account');
  }
  db.run('UPDATE users SET role = ?, status = ? WHERE id = ?', d.role ?? user.role, d.status ?? user.status, user.id);
  if (d.role && d.role !== user.role) notify(user.id, 'Your role was updated', `You now have ${d.role} access.`, '/dashboard');
  res.json({ ok: true });
}));

router.get('/admin/courses', handle((_req, res) => {
  res.json({ courses: db.all(`${COURSE_SUMMARY_SQL} ORDER BY c.updated_at DESC`).map(shapeCourse) });
}));

router.post('/admin/courses/:id/feature', handle((req, res) => {
  const course = db.get('SELECT * FROM courses WHERE id = ?', req.params.id);
  if (!course) throw new HttpError(404, 'Course not found');
  db.run('UPDATE courses SET featured = 1 - featured WHERE id = ?', course.id);
  res.json({ ok: true });
}));

router.post('/admin/categories', handle((req, res) => {
  const d = validate(z.object({ name: z.string().trim().min(2).max(60), icon: z.string().trim().max(40).default('BookOpen') }), req.body);
  try {
    const { lastInsertRowid } = db.run('INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)', d.name, slugify(d.name), d.icon);
    res.status(201).json({ id: Number(lastInsertRowid) });
  } catch {
    throw new HttpError(409, 'A category with this name already exists');
  }
}));

router.delete('/admin/categories/:id', handle((req, res) => {
  db.run('DELETE FROM categories WHERE id = ?', req.params.id);
  res.json({ ok: true });
}));

router.post('/admin/announcements', handle((req, res) => {
  const d = validate(z.object({ title: z.string().trim().min(3).max(200), body: z.string().trim().min(3).max(5000) }), req.body);
  db.run('INSERT INTO announcements (course_id, author_id, title, body) VALUES (NULL, ?, ?, ?)', req.user.id, d.title, d.body);
  const users = db.all("SELECT id FROM users WHERE status = 'active' AND id != ?", req.user.id);
  db.transaction(() => users.forEach((u) => notify(u.id, d.title, d.body.slice(0, 140), '/dashboard')));
  res.status(201).json({ ok: true, notified: users.length });
}));

export default router;
