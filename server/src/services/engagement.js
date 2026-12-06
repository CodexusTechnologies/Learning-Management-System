import crypto from 'node:crypto';
import { db } from '../db/index.js';

export const XP_RULES = {
  lesson_completed: 10,
  quiz_passed: 25,
  quiz_perfect: 15,
  assignment_submitted: 20,
  course_completed: 100,
  review_posted: 5,
  discussion_posted: 5,
};

export const BADGES = [
  { code: 'first_steps', name: 'First Steps', description: 'Complete your very first lesson', icon: 'Footprints', xp_reward: 10 },
  { code: 'quiz_master', name: 'Quiz Master', description: 'Score 100 percent on any quiz', icon: 'Brain', xp_reward: 25 },
  { code: 'finisher', name: 'Finisher', description: 'Complete an entire course', icon: 'Trophy', xp_reward: 50 },
  { code: 'collector', name: 'Knowledge Collector', description: 'Enroll in five courses', icon: 'Library', xp_reward: 20 },
  { code: 'streak_7', name: 'On Fire', description: 'Learn seven days in a row', icon: 'Flame', xp_reward: 50 },
  { code: 'helper', name: 'Community Helper', description: 'Reply to five discussion threads', icon: 'HeartHandshake', xp_reward: 20 },
  { code: 'critic', name: 'Trusted Critic', description: 'Write your first course review', icon: 'Star', xp_reward: 10 },
  { code: 'xp_1000', name: 'Rising Star', description: 'Earn 1,000 XP across the platform', icon: 'Rocket', xp_reward: 0 },
];

export function notify(userId, title, body = '', link = '') {
  db.run('INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)', userId, title, body, link);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Updates the daily learning streak for the user. */
export function touchStreak(userId) {
  const user = db.get('SELECT streak, last_active_date FROM users WHERE id = ?', userId);
  if (!user) return;
  const now = today();
  if (user.last_active_date === now) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const streak = user.last_active_date === yesterday ? user.streak + 1 : 1;
  db.run('UPDATE users SET streak = ?, last_active_date = ? WHERE id = ?', streak, now, userId);
}

export function awardBadge(userId, code) {
  const badge = db.get('SELECT * FROM badges WHERE code = ?', code);
  if (!badge) return false;
  const res = db.run('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)', userId, badge.id);
  if (res.changes > 0) {
    if (badge.xp_reward) db.run('UPDATE users SET xp = xp + ? WHERE id = ?', badge.xp_reward, userId);
    notify(userId, `Badge unlocked: ${badge.name}`, badge.description, '/profile');
    return true;
  }
  return false;
}

/** Records an activity, grants XP and evaluates badge rules. */
export function recordActivity(userId, type, meta = {}) {
  const xp = XP_RULES[type] || 0;
  db.run('INSERT INTO activity (user_id, type, meta, xp) VALUES (?, ?, ?, ?)', userId, type, JSON.stringify(meta), xp);
  if (xp) db.run('UPDATE users SET xp = xp + ? WHERE id = ?', xp, userId);
  touchStreak(userId);
  evaluateBadges(userId);
  return xp;
}

export function evaluateBadges(userId) {
  const count = (sql) => db.get(sql, userId).n;
  const earned = [];
  const check = (cond, code) => cond && awardBadge(userId, code) && earned.push(code);

  check(count('SELECT COUNT(*) n FROM lesson_progress WHERE user_id = ?') >= 1, 'first_steps');
  check(count('SELECT COUNT(*) n FROM quiz_attempts WHERE user_id = ? AND score = total AND total > 0') >= 1, 'quiz_master');
  check(count('SELECT COUNT(*) n FROM enrollments WHERE user_id = ? AND completed_at IS NOT NULL') >= 1, 'finisher');
  check(count('SELECT COUNT(*) n FROM enrollments WHERE user_id = ?') >= 5, 'collector');
  check(count('SELECT COUNT(*) n FROM replies WHERE user_id = ?') >= 5, 'helper');
  check(count('SELECT COUNT(*) n FROM reviews WHERE user_id = ?') >= 1, 'critic');
  const user = db.get('SELECT xp, streak FROM users WHERE id = ?', userId);
  check(user && user.streak >= 7, 'streak_7');
  check(user && user.xp >= 1000, 'xp_1000');
  return earned;
}

export function certificateCode() {
  return 'CDX-' + crypto.randomBytes(4).toString('hex').toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
}

/** Returns progress numbers for a learner in a course. */
export function courseProgress(userId, courseId) {
  const total = db.get('SELECT COUNT(*) n FROM lessons WHERE course_id = ?', courseId).n;
  const done = db.get('SELECT COUNT(*) n FROM lesson_progress WHERE user_id = ? AND course_id = ?', userId, courseId).n;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
}

/** Marks the enrollment complete and issues a certificate once every lesson is done. */
export function maybeCompleteCourse(userId, courseId) {
  const progress = courseProgress(userId, courseId);
  if (progress.total === 0 || progress.done < progress.total) return null;
  const enrollment = db.get('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', userId, courseId);
  if (!enrollment || enrollment.completed_at) return null;

  db.run("UPDATE enrollments SET completed_at = datetime('now') WHERE id = ?", enrollment.id);
  const code = certificateCode();
  db.run('INSERT OR IGNORE INTO certificates (user_id, course_id, code) VALUES (?, ?, ?)', userId, courseId, code);
  const course = db.get('SELECT title FROM courses WHERE id = ?', courseId);
  recordActivity(userId, 'course_completed', { courseId });
  const cert = db.get('SELECT code FROM certificates WHERE user_id = ? AND course_id = ?', userId, courseId);
  notify(userId, 'Certificate earned', `You completed ${course.title}. Your certificate is ready.`, `/certificates/${cert.code}`);
  return cert.code;
}

export function seedBadges() {
  for (const b of BADGES) {
    db.run(
      'INSERT OR IGNORE INTO badges (code, name, description, icon, xp_reward) VALUES (?, ?, ?, ?, ?)',
      b.code, b.name, b.description, b.icon, b.xp_reward,
    );
  }
}
