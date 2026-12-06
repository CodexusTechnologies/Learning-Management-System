import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { handle, HttpError, validate } from '../utils/http.js';
import { notify, recordActivity } from '../services/engagement.js';

const router = Router();
router.use(['/courses/:id/discussions', '/discussions'], requireAuth);

function canParticipate(user, courseId) {
  const course = db.get('SELECT instructor_id FROM courses WHERE id = ?', courseId);
  if (!course) throw new HttpError(404, 'Course not found');
  if (user.role === 'admin' || course.instructor_id === user.id) return course;
  if (!db.get('SELECT 1 AS x FROM enrollments WHERE user_id = ? AND course_id = ?', user.id, courseId)) {
    throw new HttpError(403, 'Enroll in the course to join the discussion');
  }
  return course;
}

const author = (r) => ({ name: r.name, avatarColor: r.avatar_color, role: r.role });

router.get('/courses/:id/discussions', handle((req, res) => {
  const course = canParticipate(req.user, req.params.id);
  const threads = db.all(`
    SELECT d.*, u.name, u.avatar_color, u.role, (SELECT COUNT(*) FROM replies r WHERE r.discussion_id = d.id) AS reply_count
    FROM discussions d JOIN users u ON u.id = d.user_id WHERE d.course_id = ? ORDER BY d.created_at DESC`, req.params.id);
  res.json({
    discussions: threads.map((t) => {
      const replies = db.all(`SELECT r.*, u.name, u.avatar_color, u.role, r.user_id = ? AS is_instructor
                              FROM replies r JOIN users u ON u.id = r.user_id WHERE r.discussion_id = ? ORDER BY r.created_at`,
      course.instructor_id, t.id);
      return {
        id: t.id, title: t.title, body: t.body, resolved: !!t.resolved, createdAt: t.created_at, replyCount: t.reply_count,
        author: author(t), isInstructor: t.user_id === course.instructor_id,
        replies: replies.map((r) => ({ id: r.id, body: r.body, createdAt: r.created_at, author: author(r), isInstructor: !!r.is_instructor })),
      };
    }),
  });
}));

const threadSchema = z.object({ title: z.string().trim().min(3).max(200), body: z.string().trim().min(3).max(10000) });

router.post('/courses/:id/discussions', handle((req, res) => {
  const course = canParticipate(req.user, req.params.id);
  const data = validate(threadSchema, req.body);
  const { lastInsertRowid } = db.run('INSERT INTO discussions (course_id, user_id, title, body) VALUES (?, ?, ?, ?)', req.params.id, req.user.id, data.title, data.body);
  recordActivity(req.user.id, 'discussion_posted', { discussionId: Number(lastInsertRowid) });
  if (course.instructor_id !== req.user.id) notify(course.instructor_id, 'New question from a student', data.title, '/instructor');
  res.status(201).json({ id: Number(lastInsertRowid) });
}));

router.post('/discussions/:id/replies', handle((req, res) => {
  const thread = db.get('SELECT * FROM discussions WHERE id = ?', req.params.id);
  if (!thread) throw new HttpError(404, 'Discussion not found');
  canParticipate(req.user, thread.course_id);
  const { body } = validate(z.object({ body: z.string().trim().min(1).max(10000) }), req.body);
  db.run('INSERT INTO replies (discussion_id, user_id, body) VALUES (?, ?, ?)', thread.id, req.user.id, body);
  recordActivity(req.user.id, 'discussion_replied', { discussionId: thread.id });
  if (thread.user_id !== req.user.id) notify(thread.user_id, 'New reply to your question', thread.title, '');
  res.status(201).json({ ok: true });
}));

router.post('/discussions/:id/resolve', handle((req, res) => {
  const thread = db.get('SELECT * FROM discussions WHERE id = ?', req.params.id);
  if (!thread) throw new HttpError(404, 'Discussion not found');
  const course = canParticipate(req.user, thread.course_id);
  if (![thread.user_id, course.instructor_id].includes(req.user.id) && req.user.role !== 'admin') {
    throw new HttpError(403, 'Only the author or instructor can resolve this thread');
  }
  db.run('UPDATE discussions SET resolved = 1 - resolved WHERE id = ?', thread.id);
  res.json({ ok: true });
}));

export default router;
