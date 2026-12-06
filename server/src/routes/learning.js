import { Router } from 'express';
import { z } from 'zod';
import { db, parseJson } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { handle, HttpError, validate } from '../utils/http.js';
import { courseProgress, maybeCompleteCourse, notify, recordActivity } from '../services/engagement.js';
import { COURSE_SUMMARY_SQL, loadCurriculum, shapeCourse } from './courses.js';

const router = Router();
router.use('/learn', requireAuth);

function assertAccess(user, courseId) {
  const course = db.get('SELECT id, instructor_id FROM courses WHERE id = ?', courseId);
  if (!course) throw new HttpError(404, 'Course not found');
  if (user.role === 'admin' || course.instructor_id === user.id) return { preview: true };
  const enrollment = db.get('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?', user.id, courseId);
  if (!enrollment) throw new HttpError(403, 'Enroll in this course to access its lessons');
  return { preview: false };
}

function getLesson(id) {
  const lesson = db.get('SELECT * FROM lessons WHERE id = ?', id);
  if (!lesson) throw new HttpError(404, 'Lesson not found');
  return lesson;
}

function markComplete(userId, lesson) {
  const res = db.run('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, course_id) VALUES (?, ?, ?)', userId, lesson.id, lesson.course_id);
  let xp = 0;
  if (res.changes > 0) xp = recordActivity(userId, 'lesson_completed', { lessonId: lesson.id, courseId: lesson.course_id });
  const certificate = maybeCompleteCourse(userId, lesson.course_id);
  return { xp, certificate, progress: courseProgress(userId, lesson.course_id) };
}

router.get('/learn/:slug', handle((req, res) => {
  const row = db.get(`${COURSE_SUMMARY_SQL} WHERE c.slug = ?`, req.params.slug);
  if (!row) throw new HttpError(404, 'Course not found');
  assertAccess(req.user, row.id);
  const course = shapeCourse(row);
  course.curriculum = loadCurriculum(row.id);
  const completed = db.all('SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND course_id = ?', req.user.id, row.id).map((r) => r.lesson_id);
  const enrollment = db.get('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', req.user.id, row.id);
  const certificate = db.get('SELECT code FROM certificates WHERE user_id = ? AND course_id = ?', req.user.id, row.id);
  const announcements = db.all(`
    SELECT a.*, u.name AS author FROM announcements a JOIN users u ON u.id = a.author_id
    WHERE a.course_id = ? ORDER BY a.created_at DESC LIMIT 10`, row.id);
  res.json({
    course,
    completed,
    lastLessonId: enrollment?.last_lesson_id || null,
    progress: courseProgress(req.user.id, row.id),
    certificate: certificate?.code || null,
    announcements: announcements.map((a) => ({ id: a.id, title: a.title, body: a.body, author: a.author, createdAt: a.created_at })),
  });
}));

router.get('/learn/lessons/:id', handle((req, res) => {
  const lesson = getLesson(req.params.id);
  assertAccess(req.user, lesson.course_id);
  db.run('UPDATE enrollments SET last_lesson_id = ? WHERE user_id = ? AND course_id = ?', lesson.id, req.user.id, lesson.course_id);

  const payload = {
    id: lesson.id,
    title: lesson.title,
    type: lesson.type,
    content: lesson.content,
    videoUrl: lesson.video_url,
    durationMin: lesson.duration_min,
    passMark: lesson.pass_mark,
    completed: !!db.get('SELECT 1 AS x FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', req.user.id, lesson.id),
    note: db.get('SELECT body FROM notes WHERE user_id = ? AND lesson_id = ?', req.user.id, lesson.id)?.body || '',
  };
  if (lesson.type === 'quiz') {
    payload.questions = db.all('SELECT id, question, options FROM quiz_questions WHERE lesson_id = ? ORDER BY position, id', lesson.id)
      .map((q) => ({ id: q.id, question: q.question, options: parseJson(q.options, []) }));
    const best = db.get('SELECT MAX(score * 100 / total) AS best, COUNT(*) AS attempts FROM quiz_attempts WHERE user_id = ? AND lesson_id = ?', req.user.id, lesson.id);
    payload.attempts = { count: best.attempts, bestPercent: best.best ?? null };
  }
  if (lesson.type === 'assignment') {
    const s = db.get('SELECT * FROM submissions WHERE user_id = ? AND lesson_id = ? ORDER BY id DESC LIMIT 1', req.user.id, lesson.id);
    payload.submission = s ? { content: s.content, status: s.status, grade: s.grade, feedback: s.feedback, submittedAt: s.submitted_at } : null;
  }
  res.json({ lesson: payload });
}));

router.post('/learn/lessons/:id/complete', handle((req, res) => {
  const lesson = getLesson(req.params.id);
  assertAccess(req.user, lesson.course_id);
  if (lesson.type === 'quiz') throw new HttpError(400, 'Pass the quiz to complete this lesson');
  if (lesson.type === 'assignment') throw new HttpError(400, 'Submit the assignment to complete this lesson');
  res.json(markComplete(req.user.id, lesson));
}));

const quizSchema = z.object({ answers: z.array(z.number().int().min(-1)).max(200) });

router.post('/learn/lessons/:id/quiz', handle((req, res) => {
  const lesson = getLesson(req.params.id);
  if (lesson.type !== 'quiz') throw new HttpError(400, 'This lesson is not a quiz');
  assertAccess(req.user, lesson.course_id);
  const { answers } = validate(quizSchema, req.body);
  const questions = db.all('SELECT * FROM quiz_questions WHERE lesson_id = ? ORDER BY position, id', lesson.id);
  let score = 0;
  const results = questions.map((q, i) => {
    const correct = answers[i] === q.answer_index;
    if (correct) score += 1;
    return { questionId: q.id, selected: answers[i] ?? -1, correctIndex: q.answer_index, correct, explanation: q.explanation };
  });
  const total = questions.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  const passed = percent >= lesson.pass_mark;
  db.run('INSERT INTO quiz_attempts (user_id, lesson_id, score, total, passed, answers) VALUES (?, ?, ?, ?, ?, ?)',
    req.user.id, lesson.id, score, total, passed ? 1 : 0, JSON.stringify(answers));

  let xp = 0;
  let completion = { certificate: null, progress: courseProgress(req.user.id, lesson.course_id) };
  if (passed) {
    const firstPass = db.get('SELECT COUNT(*) n FROM quiz_attempts WHERE user_id = ? AND lesson_id = ? AND passed = 1', req.user.id, lesson.id).n === 1;
    if (firstPass) {
      xp += recordActivity(req.user.id, 'quiz_passed', { lessonId: lesson.id, percent });
      if (score === total) xp += recordActivity(req.user.id, 'quiz_perfect', { lessonId: lesson.id });
    }
    const done = markComplete(req.user.id, lesson);
    xp += done.xp;
    completion = done;
  }
  res.json({ score, total, percent, passed, passMark: lesson.pass_mark, results, xp, ...completion });
}));

const submissionSchema = z.object({ content: z.string().trim().min(10, 'must be at least 10 characters').max(20000) });

router.post('/learn/lessons/:id/submission', handle((req, res) => {
  const lesson = getLesson(req.params.id);
  if (lesson.type !== 'assignment') throw new HttpError(400, 'This lesson is not an assignment');
  assertAccess(req.user, lesson.course_id);
  const { content } = validate(submissionSchema, req.body);
  db.run('INSERT INTO submissions (user_id, lesson_id, course_id, content) VALUES (?, ?, ?, ?)', req.user.id, lesson.id, lesson.course_id, content);
  const xp = recordActivity(req.user.id, 'assignment_submitted', { lessonId: lesson.id });
  const course = db.get('SELECT instructor_id, title FROM courses WHERE id = ?', lesson.course_id);
  notify(course.instructor_id, 'New assignment submission', `${req.user.name} submitted "${lesson.title}" in ${course.title}.`, '/instructor/grading');
  const done = markComplete(req.user.id, lesson);
  res.status(201).json({ ...done, xp: xp + done.xp });
}));

router.put('/learn/lessons/:id/note', handle((req, res) => {
  const lesson = getLesson(req.params.id);
  assertAccess(req.user, lesson.course_id);
  const { body } = validate(z.object({ body: z.string().max(20000) }), req.body);
  db.run(`INSERT INTO notes (user_id, lesson_id, body) VALUES (?, ?, ?)
          ON CONFLICT(user_id, lesson_id) DO UPDATE SET body = excluded.body, updated_at = datetime('now')`,
    req.user.id, lesson.id, body);
  res.json({ ok: true });
}));

export default router;
