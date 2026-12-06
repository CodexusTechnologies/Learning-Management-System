import { Router } from 'express';
import { z } from 'zod';
import { db, parseJson } from '../db/index.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { handle, HttpError, validate } from '../utils/http.js';
import { courseProgress, evaluateBadges, notify, recordActivity } from '../services/engagement.js';

const router = Router();

export const COURSE_SUMMARY_SQL = `
  SELECT c.*, u.name AS instructor_name, u.headline AS instructor_headline, u.avatar_color AS instructor_color,
         cat.name AS category_name, cat.slug AS category_slug,
         (SELECT ROUND(AVG(rating), 1) FROM reviews r WHERE r.course_id = c.id) AS rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.course_id = c.id) AS review_count,
         (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
         (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
         (SELECT COALESCE(SUM(duration_min), 0) FROM lessons l WHERE l.course_id = c.id) AS duration_min
  FROM courses c
  JOIN users u ON u.id = c.instructor_id
  LEFT JOIN categories cat ON cat.id = c.category_id
`;

export function shapeCourse(c) {
  return {
    id: c.id,
    title: c.title,
    slug: c.slug,
    subtitle: c.subtitle,
    description: c.description,
    level: c.level,
    language: c.language,
    price: c.price,
    coverHue: c.cover_hue,
    coverIcon: c.cover_icon,
    status: c.status,
    featured: !!c.featured,
    outcomes: parseJson(c.outcomes, []),
    requirements: parseJson(c.requirements, []),
    category: c.category_name ? { name: c.category_name, slug: c.category_slug } : null,
    categoryId: c.category_id,
    instructor: { id: c.instructor_id, name: c.instructor_name, headline: c.instructor_headline, avatarColor: c.instructor_color },
    rating: c.rating || 0,
    reviewCount: c.review_count || 0,
    studentCount: c.student_count || 0,
    lessonCount: c.lesson_count || 0,
    durationMin: c.duration_min || 0,
    createdAt: c.created_at,
    updatedAt: c.updated_at,
  };
}

export function loadCurriculum(courseId, { includeContent = false } = {}) {
  const sections = db.all('SELECT * FROM sections WHERE course_id = ? ORDER BY position, id', courseId);
  const lessons = db.all('SELECT * FROM lessons WHERE course_id = ? ORDER BY position, id', courseId);
  return sections.map((s) => ({
    id: s.id,
    title: s.title,
    position: s.position,
    lessons: lessons
      .filter((l) => l.section_id === s.id)
      .map((l) => ({
        id: l.id,
        title: l.title,
        type: l.type,
        durationMin: l.duration_min,
        isPreview: !!l.is_preview,
        position: l.position,
        ...(includeContent ? { content: l.content, videoUrl: l.video_url, passMark: l.pass_mark } : {}),
      })),
  }));
}

router.get('/categories', handle((_req, res) => {
  const rows = db.all(`
    SELECT cat.*, (SELECT COUNT(*) FROM courses c WHERE c.category_id = cat.id AND c.status = 'published') AS course_count
    FROM categories cat ORDER BY cat.name`);
  res.json({ categories: rows.map((r) => ({ id: r.id, name: r.name, slug: r.slug, icon: r.icon, courseCount: r.course_count })) });
}));

router.get('/stats', handle((_req, res) => {
  const one = (sql) => db.get(sql).n;
  res.json({
    learners: one("SELECT COUNT(*) n FROM users WHERE role = 'student'"),
    instructors: one("SELECT COUNT(*) n FROM users WHERE role = 'instructor'"),
    courses: one("SELECT COUNT(*) n FROM courses WHERE status = 'published'"),
    lessons: one('SELECT COUNT(*) n FROM lessons'),
    certificates: one('SELECT COUNT(*) n FROM certificates'),
    enrollments: one('SELECT COUNT(*) n FROM enrollments'),
  });
}));

router.get('/courses', optionalAuth, handle((req, res) => {
  const { search = '', category = '', level = '', sort = 'popular', featured, price } = req.query;
  const where = ["c.status = 'published'"];
  const params = [];
  if (search) {
    where.push('(c.title LIKE ? OR c.subtitle LIKE ? OR u.name LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category) { where.push('cat.slug = ?'); params.push(category); }
  if (level) { where.push('c.level = ?'); params.push(level); }
  if (featured === 'true') where.push('c.featured = 1');
  if (price === 'free') where.push('c.price = 0');
  if (price === 'paid') where.push('c.price > 0');
  const order = {
    popular: 'student_count DESC',
    rating: 'rating DESC',
    newest: 'c.created_at DESC',
    price_low: 'c.price ASC',
    price_high: 'c.price DESC',
  }[sort] || 'student_count DESC';
  const rows = db.all(`${COURSE_SUMMARY_SQL} WHERE ${where.join(' AND ')} ORDER BY ${order}, c.id DESC`, ...params);
  res.json({ courses: rows.map(shapeCourse) });
}));

router.get('/courses/:slug', optionalAuth, handle((req, res) => {
  const row = db.get(`${COURSE_SUMMARY_SQL} WHERE c.slug = ? OR c.id = ?`, req.params.slug, Number(req.params.slug) || -1);
  if (!row) throw new HttpError(404, 'Course not found');
  const isOwner = req.user && (req.user.id === row.instructor_id || req.user.role === 'admin');
  if (row.status !== 'published' && !isOwner) throw new HttpError(404, 'Course not found');

  const course = shapeCourse(row);
  course.curriculum = loadCurriculum(row.id);
  const instructorStats = db.get(`
    SELECT COUNT(DISTINCT c.id) AS courses, COUNT(e.id) AS students
    FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id
    WHERE c.instructor_id = ? AND c.status = 'published'`, row.instructor_id);
  const bio = db.get('SELECT bio FROM users WHERE id = ?', row.instructor_id);
  course.instructor = { ...course.instructor, bio: bio?.bio || '', ...instructorStats };
  course.ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: db.get('SELECT COUNT(*) n FROM reviews WHERE course_id = ? AND rating = ?', row.id, stars).n,
  }));
  course.reviews = db.all(`
    SELECT r.*, u.name, u.avatar_color FROM reviews r JOIN users u ON u.id = r.user_id
    WHERE r.course_id = ? ORDER BY r.created_at DESC LIMIT 20`, row.id).map((r) => ({
    id: r.id, rating: r.rating, comment: r.comment, createdAt: r.created_at,
    user: { name: r.name, avatarColor: r.avatar_color },
  }));

  if (req.user) {
    const enrollment = db.get('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', req.user.id, row.id);
    course.enrollment = enrollment
      ? { enrolledAt: enrollment.enrolled_at, completedAt: enrollment.completed_at, lastLessonId: enrollment.last_lesson_id, progress: courseProgress(req.user.id, row.id) }
      : null;
    course.myReview = db.get('SELECT rating, comment FROM reviews WHERE user_id = ? AND course_id = ?', req.user.id, row.id) || null;
  }
  course.canEdit = !!isOwner;
  res.json({ course });
}));

router.post('/courses/:id/enroll', requireAuth, handle((req, res) => {
  const course = db.get("SELECT * FROM courses WHERE id = ? AND status = 'published'", req.params.id);
  if (!course) throw new HttpError(404, 'Course not found');
  const result = db.run('INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)', req.user.id, course.id);
  if (result.changes > 0) {
    recordActivity(req.user.id, 'enrolled', { courseId: course.id });
    evaluateBadges(req.user.id);
    notify(req.user.id, 'Enrollment confirmed', `You are now enrolled in ${course.title}.`, `/courses/${course.slug}`);
    notify(course.instructor_id, 'New student', `${req.user.name} enrolled in ${course.title}.`, '/instructor');
  }
  res.status(201).json({ ok: true });
}));

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).default(''),
});

router.post('/courses/:id/reviews', requireAuth, handle((req, res) => {
  const data = validate(reviewSchema, req.body);
  const enrolled = db.get('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?', req.user.id, req.params.id);
  if (!enrolled) throw new HttpError(403, 'Enroll in the course before leaving a review');
  const existing = db.get('SELECT id FROM reviews WHERE user_id = ? AND course_id = ?', req.user.id, req.params.id);
  if (existing) {
    db.run("UPDATE reviews SET rating = ?, comment = ?, created_at = datetime('now') WHERE id = ?", data.rating, data.comment, existing.id);
  } else {
    db.run('INSERT INTO reviews (user_id, course_id, rating, comment) VALUES (?, ?, ?, ?)', req.user.id, req.params.id, data.rating, data.comment);
    recordActivity(req.user.id, 'review_posted', { courseId: Number(req.params.id) });
  }
  res.status(201).json({ ok: true });
}));

export default router;
