import { Router } from 'express';
import { z } from 'zod';
import { db, parseJson } from '../db/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { handle, HttpError, slugify, validate } from '../utils/http.js';
import { courseProgress, notify } from '../services/engagement.js';
import { COURSE_SUMMARY_SQL, shapeCourse } from './courses.js';

const router = Router();
router.use('/instructor', requireAuth, requireRole('instructor', 'admin'));

function ownCourse(user, courseId) {
  const course = db.get('SELECT * FROM courses WHERE id = ?', courseId);
  if (!course) throw new HttpError(404, 'Course not found');
  if (user.role !== 'admin' && course.instructor_id !== user.id) throw new HttpError(403, 'You can only manage your own courses');
  return course;
}

function touch(courseId) {
  db.run("UPDATE courses SET updated_at = datetime('now') WHERE id = ?", courseId);
}

function uniqueSlug(title, ignoreId = 0) {
  const base = slugify(title) || 'course';
  let slug = base;
  let i = 2;
  while (db.get('SELECT id FROM courses WHERE slug = ? AND id != ?', slug, ignoreId)) slug = `${base}-${i++}`;
  return slug;
}

router.get('/instructor/overview', handle((req, res) => {
  const scope = req.user.role === 'admin' && req.query.all === 'true' ? '1 = 1' : 'c.instructor_id = ?';
  const args = scope === '1 = 1' ? [] : [req.user.id];
  const courses = db.all(`${COURSE_SUMMARY_SQL} WHERE ${scope} ORDER BY c.updated_at DESC`, ...args).map(shapeCourse);
  const ids = courses.map((c) => c.id);
  const inList = ids.length ? ids.join(',') : '0';
  const revenue = db.get(`SELECT COALESCE(SUM(c.price), 0) AS r FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.id IN (${inList})`).r;
  const rating = db.get(`SELECT ROUND(AVG(rating), 2) AS r FROM reviews WHERE course_id IN (${inList})`).r || 0;
  const completions = db.get(`SELECT COUNT(*) n FROM enrollments WHERE completed_at IS NOT NULL AND course_id IN (${inList})`).n;
  const students = db.get(`SELECT COUNT(DISTINCT user_id) n FROM enrollments WHERE course_id IN (${inList})`).n;
  const enrollTotal = db.get(`SELECT COUNT(*) n FROM enrollments WHERE course_id IN (${inList})`).n;

  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10));
  const daily = db.all(`SELECT date(enrolled_at) d, COUNT(*) n FROM enrollments WHERE course_id IN (${inList}) AND date(enrolled_at) >= ? GROUP BY d`, days[0]);
  const enrollmentTrend = days.map((d) => ({ date: d, count: daily.find((x) => x.d === d)?.n || 0 }));

  const recentReviews = db.all(`SELECT r.rating, r.comment, r.created_at, u.name, u.avatar_color, c.title FROM reviews r
    JOIN users u ON u.id = r.user_id JOIN courses c ON c.id = r.course_id WHERE r.course_id IN (${inList}) ORDER BY r.created_at DESC LIMIT 5`);
  const pending = db.get(`SELECT COUNT(*) n FROM submissions WHERE status = 'submitted' AND course_id IN (${inList})`).n;
  const openQuestions = db.get(`SELECT COUNT(*) n FROM discussions WHERE resolved = 0 AND course_id IN (${inList})`).n;

  res.json({
    stats: { courses: courses.length, published: courses.filter((c) => c.status === 'published').length, students, enrollments: enrollTotal, revenue, rating, completions, completionRate: enrollTotal ? Math.round((completions / enrollTotal) * 100) : 0, pendingSubmissions: pending, openQuestions },
    enrollmentTrend,
    courses,
    recentReviews: recentReviews.map((r) => ({ rating: r.rating, comment: r.comment, createdAt: r.created_at, course: r.title, user: { name: r.name, avatarColor: r.avatar_color } })),
  });
}));

const courseSchema = z.object({
  title: z.string().trim().min(3).max(150),
  subtitle: z.string().trim().max(250).default(''),
  description: z.string().trim().max(20000).default(''),
  categoryId: z.number().int().nullable().optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'All Levels']).default('Beginner'),
  language: z.string().trim().max(40).default('English'),
  price: z.number().min(0).max(10000).default(0),
  coverHue: z.number().int().min(0).max(360).default(220),
  coverIcon: z.string().trim().max(40).default('BookOpen'),
  outcomes: z.array(z.string().trim().max(200)).max(20).default([]),
  requirements: z.array(z.string().trim().max(200)).max(20).default([]),
});

router.post('/instructor/courses', handle((req, res) => {
  const d = validate(courseSchema, req.body);
  const slug = uniqueSlug(d.title);
  const { lastInsertRowid } = db.run(
    `INSERT INTO courses (title, slug, subtitle, description, category_id, instructor_id, level, language, price, cover_hue, cover_icon, outcomes, requirements)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    d.title, slug, d.subtitle, d.description, d.categoryId ?? null, req.user.id, d.level, d.language, d.price, d.coverHue, d.coverIcon,
    JSON.stringify(d.outcomes.filter(Boolean)), JSON.stringify(d.requirements.filter(Boolean)),
  );
  db.run('INSERT INTO sections (course_id, title, position) VALUES (?, ?, 0)', lastInsertRowid, 'Getting Started');
  res.status(201).json({ id: Number(lastInsertRowid), slug });
}));

router.get('/instructor/courses/:id', handle((req, res) => {
  ownCourse(req.user, req.params.id);
  const row = db.get(`${COURSE_SUMMARY_SQL} WHERE c.id = ?`, req.params.id);
  const course = shapeCourse(row);
  const sections = db.all('SELECT * FROM sections WHERE course_id = ? ORDER BY position, id', row.id);
  const lessons = db.all('SELECT * FROM lessons WHERE course_id = ? ORDER BY position, id', row.id);
  const questions = db.all('SELECT q.* FROM quiz_questions q JOIN lessons l ON l.id = q.lesson_id WHERE l.course_id = ? ORDER BY q.position, q.id', row.id);
  course.curriculum = sections.map((s) => ({
    id: s.id, title: s.title, position: s.position,
    lessons: lessons.filter((l) => l.section_id === s.id).map((l) => ({
      id: l.id, title: l.title, type: l.type, content: l.content, videoUrl: l.video_url, durationMin: l.duration_min,
      isPreview: !!l.is_preview, passMark: l.pass_mark, position: l.position,
      questions: questions.filter((q) => q.lesson_id === l.id).map((q) => ({ id: q.id, question: q.question, options: parseJson(q.options, []), answerIndex: q.answer_index, explanation: q.explanation })),
    })),
  }));
  res.json({ course });
}));

router.put('/instructor/courses/:id', handle((req, res) => {
  const course = ownCourse(req.user, req.params.id);
  const d = validate(courseSchema, req.body);
  const slug = d.title !== course.title ? uniqueSlug(d.title, course.id) : course.slug;
  db.run(
    `UPDATE courses SET title = ?, slug = ?, subtitle = ?, description = ?, category_id = ?, level = ?, language = ?, price = ?,
       cover_hue = ?, cover_icon = ?, outcomes = ?, requirements = ?, updated_at = datetime('now') WHERE id = ?`,
    d.title, slug, d.subtitle, d.description, d.categoryId ?? null, d.level, d.language, d.price, d.coverHue, d.coverIcon,
    JSON.stringify(d.outcomes.filter(Boolean)), JSON.stringify(d.requirements.filter(Boolean)), course.id,
  );
  res.json({ ok: true, slug });
}));

router.post('/instructor/courses/:id/status', handle((req, res) => {
  const course = ownCourse(req.user, req.params.id);
  const { status } = validate(z.object({ status: z.enum(['draft', 'published', 'archived']) }), req.body);
  if (status === 'published') {
    const lessonCount = db.get('SELECT COUNT(*) n FROM lessons WHERE course_id = ?', course.id).n;
    if (lessonCount === 0) throw new HttpError(400, 'Add at least one lesson before publishing');
  }
  db.run("UPDATE courses SET status = ?, updated_at = datetime('now') WHERE id = ?", status, course.id);
  res.json({ ok: true, status });
}));

router.delete('/instructor/courses/:id', handle((req, res) => {
  const course = ownCourse(req.user, req.params.id);
  db.run('DELETE FROM courses WHERE id = ?', course.id);
  res.json({ ok: true });
}));

/* Curriculum builder */

router.post('/instructor/courses/:id/sections', handle((req, res) => {
  const course = ownCourse(req.user, req.params.id);
  const { title } = validate(z.object({ title: z.string().trim().min(1).max(150) }), req.body);
  const pos = db.get('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM sections WHERE course_id = ?', course.id).p;
  const { lastInsertRowid } = db.run('INSERT INTO sections (course_id, title, position) VALUES (?, ?, ?)', course.id, title, pos);
  touch(course.id);
  res.status(201).json({ id: Number(lastInsertRowid) });
}));

function ownSection(user, id) {
  const section = db.get('SELECT * FROM sections WHERE id = ?', id);
  if (!section) throw new HttpError(404, 'Section not found');
  ownCourse(user, section.course_id);
  return section;
}

router.put('/instructor/sections/:id', handle((req, res) => {
  const section = ownSection(req.user, req.params.id);
  const { title } = validate(z.object({ title: z.string().trim().min(1).max(150) }), req.body);
  db.run('UPDATE sections SET title = ? WHERE id = ?', title, section.id);
  touch(section.course_id);
  res.json({ ok: true });
}));

router.delete('/instructor/sections/:id', handle((req, res) => {
  const section = ownSection(req.user, req.params.id);
  db.run('DELETE FROM sections WHERE id = ?', section.id);
  touch(section.course_id);
  res.json({ ok: true });
}));

function move(table, row, scopeColumn, direction) {
  const siblings = db.all(`SELECT id FROM ${table} WHERE ${scopeColumn} = ? ORDER BY position, id`, row[scopeColumn]).map((r) => r.id);
  const idx = siblings.indexOf(row.id);
  const target = direction === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= siblings.length) return;
  [siblings[idx], siblings[target]] = [siblings[target], siblings[idx]];
  db.transaction(() => siblings.forEach((id, i) => db.run(`UPDATE ${table} SET position = ? WHERE id = ?`, i, id)));
}

router.post('/instructor/sections/:id/move', handle((req, res) => {
  const section = ownSection(req.user, req.params.id);
  move('sections', section, 'course_id', req.body?.direction);
  res.json({ ok: true });
}));

const questionSchema = z.object({
  question: z.string().trim().min(1).max(1000),
  options: z.array(z.string().trim().min(1).max(500)).min(2).max(8),
  answerIndex: z.number().int().min(0),
  explanation: z.string().trim().max(2000).default(''),
});

const lessonSchema = z.object({
  title: z.string().trim().min(1).max(200),
  type: z.enum(['video', 'article', 'quiz', 'assignment']).default('article'),
  content: z.string().max(100000).default(''),
  videoUrl: z.string().trim().max(500).default(''),
  durationMin: z.number().int().min(1).max(600).default(5),
  isPreview: z.boolean().default(false),
  passMark: z.number().int().min(0).max(100).default(70),
  questions: z.array(questionSchema).max(100).optional(),
});

function saveQuestions(lessonId, questions) {
  if (!questions) return;
  db.run('DELETE FROM quiz_questions WHERE lesson_id = ?', lessonId);
  questions.forEach((q, i) => {
    if (q.answerIndex >= q.options.length) throw new HttpError(400, `Question ${i + 1}: correct answer is out of range`);
    db.run('INSERT INTO quiz_questions (lesson_id, question, options, answer_index, explanation, position) VALUES (?, ?, ?, ?, ?, ?)',
      lessonId, q.question, JSON.stringify(q.options), q.answerIndex, q.explanation, i);
  });
}

router.post('/instructor/sections/:id/lessons', handle((req, res) => {
  const section = ownSection(req.user, req.params.id);
  const d = validate(lessonSchema, req.body);
  const pos = db.get('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM lessons WHERE section_id = ?', section.id).p;
  const id = db.transaction(() => {
    const { lastInsertRowid } = db.run(
      `INSERT INTO lessons (section_id, course_id, title, type, content, video_url, duration_min, position, is_preview, pass_mark)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      section.id, section.course_id, d.title, d.type, d.content, d.videoUrl, d.durationMin, pos, d.isPreview ? 1 : 0, d.passMark,
    );
    saveQuestions(lastInsertRowid, d.questions);
    return Number(lastInsertRowid);
  });
  touch(section.course_id);
  res.status(201).json({ id });
}));

function ownLesson(user, id) {
  const lesson = db.get('SELECT * FROM lessons WHERE id = ?', id);
  if (!lesson) throw new HttpError(404, 'Lesson not found');
  ownCourse(user, lesson.course_id);
  return lesson;
}

router.put('/instructor/lessons/:id', handle((req, res) => {
  const lesson = ownLesson(req.user, req.params.id);
  const d = validate(lessonSchema, req.body);
  db.transaction(() => {
    db.run(`UPDATE lessons SET title = ?, type = ?, content = ?, video_url = ?, duration_min = ?, is_preview = ?, pass_mark = ? WHERE id = ?`,
      d.title, d.type, d.content, d.videoUrl, d.durationMin, d.isPreview ? 1 : 0, d.passMark, lesson.id);
    saveQuestions(lesson.id, d.questions);
  });
  touch(lesson.course_id);
  res.json({ ok: true });
}));

router.delete('/instructor/lessons/:id', handle((req, res) => {
  const lesson = ownLesson(req.user, req.params.id);
  db.run('DELETE FROM lessons WHERE id = ?', lesson.id);
  touch(lesson.course_id);
  res.json({ ok: true });
}));

router.post('/instructor/lessons/:id/move', handle((req, res) => {
  const lesson = ownLesson(req.user, req.params.id);
  move('lessons', lesson, 'section_id', req.body?.direction);
  res.json({ ok: true });
}));

/* Learners, announcements and grading */

router.get('/instructor/courses/:id/students', handle((req, res) => {
  const course = ownCourse(req.user, req.params.id);
  const rows = db.all(`SELECT u.id, u.name, u.email, u.avatar_color, e.enrolled_at, e.completed_at FROM enrollments e
                       JOIN users u ON u.id = e.user_id WHERE e.course_id = ? ORDER BY e.enrolled_at DESC`, course.id);
  res.json({
    students: rows.map((r) => {
      const quiz = db.get(`SELECT ROUND(AVG(score * 100.0 / total)) AS avg FROM quiz_attempts qa JOIN lessons l ON l.id = qa.lesson_id
                           WHERE qa.user_id = ? AND l.course_id = ?`, r.id, course.id);
      return { id: r.id, name: r.name, email: r.email, avatarColor: r.avatar_color, enrolledAt: r.enrolled_at, completedAt: r.completed_at, progress: courseProgress(r.id, course.id), quizAverage: quiz.avg };
    }),
  });
}));

router.post('/instructor/courses/:id/announcements', handle((req, res) => {
  const course = ownCourse(req.user, req.params.id);
  const d = validate(z.object({ title: z.string().trim().min(3).max(200), body: z.string().trim().min(3).max(5000) }), req.body);
  db.run('INSERT INTO announcements (course_id, author_id, title, body) VALUES (?, ?, ?, ?)', course.id, req.user.id, d.title, d.body);
  const learners = db.all('SELECT user_id FROM enrollments WHERE course_id = ?', course.id);
  learners.forEach((l) => notify(l.user_id, `Announcement: ${course.title}`, d.title, `/learn/${course.slug}`));
  res.status(201).json({ ok: true, notified: learners.length });
}));

router.get('/instructor/submissions', handle((req, res) => {
  const status = req.query.status === 'graded' ? 'graded' : 'submitted';
  const scope = req.user.role === 'admin' ? '' : 'AND c.instructor_id = ?';
  const args = req.user.role === 'admin' ? [status] : [status, req.user.id];
  const rows = db.all(`SELECT s.*, u.name, u.avatar_color, l.title AS lesson_title, l.content AS brief, c.title AS course_title
                       FROM submissions s JOIN users u ON u.id = s.user_id JOIN lessons l ON l.id = s.lesson_id JOIN courses c ON c.id = s.course_id
                       WHERE s.status = ? ${scope} ORDER BY s.submitted_at DESC`, ...args);
  res.json({
    submissions: rows.map((s) => ({ id: s.id, content: s.content, grade: s.grade, feedback: s.feedback, status: s.status, submittedAt: s.submitted_at, gradedAt: s.graded_at, lesson: s.lesson_title, brief: s.brief, course: s.course_title, student: { name: s.name, avatarColor: s.avatar_color } })),
  });
}));

router.post('/instructor/submissions/:id/grade', handle((req, res) => {
  const sub = db.get('SELECT * FROM submissions WHERE id = ?', req.params.id);
  if (!sub) throw new HttpError(404, 'Submission not found');
  ownCourse(req.user, sub.course_id);
  const d = validate(z.object({ grade: z.number().int().min(0).max(100), feedback: z.string().trim().max(5000).default('') }), req.body);
  db.run("UPDATE submissions SET grade = ?, feedback = ?, status = 'graded', graded_at = datetime('now') WHERE id = ?", d.grade, d.feedback, sub.id);
  const lesson = db.get('SELECT l.title, c.slug FROM lessons l JOIN courses c ON c.id = l.course_id WHERE l.id = ?', sub.lesson_id);
  notify(sub.user_id, 'Assignment graded', `"${lesson.title}" received ${d.grade} out of 100.`, `/learn/${lesson.slug}?lesson=${sub.lesson_id}`);
  res.json({ ok: true });
}));

export default router;
