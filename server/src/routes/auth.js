import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/index.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { handle, HttpError, validate } from '../utils/http.js';
import { notify } from '../services/engagement.js';

const router = Router();

const COLORS = ['#020181', '#0891b2', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#2563eb', '#0d9488'];

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  headline: u.headline,
  bio: u.bio,
  avatarColor: u.avatar_color,
  xp: u.xp,
  streak: u.streak,
  createdAt: u.created_at,
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'must be at least 8 characters').max(128),
  role: z.enum(['student', 'instructor']).default('student'),
});

router.post('/register', handle((req, res) => {
  const data = validate(registerSchema, req.body);
  if (db.get('SELECT id FROM users WHERE email = ?', data.email)) {
    throw new HttpError(409, 'An account with this email already exists');
  }
  const hash = bcrypt.hashSync(data.password, 10);
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const { lastInsertRowid } = db.run(
    'INSERT INTO users (name, email, password_hash, role, avatar_color) VALUES (?, ?, ?, ?, ?)',
    data.name, data.email, hash, data.role, color,
  );
  const user = db.get('SELECT * FROM users WHERE id = ?', lastInsertRowid);
  notify(user.id, 'Welcome to Codexus LMS', 'Explore the catalog and start your first course today.', '/courses');
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

router.post('/login', handle((req, res) => {
  const data = validate(loginSchema, req.body);
  const user = db.get('SELECT * FROM users WHERE email = ?', data.email);
  if (!user || !bcrypt.compareSync(data.password, user.password_hash)) {
    throw new HttpError(401, 'Email or password is incorrect');
  }
  if (user.status !== 'active') throw new HttpError(403, 'This account has been suspended');
  res.json({ token: signToken(user), user: publicUser(user) });
}));

router.get('/me', requireAuth, handle((req, res) => {
  const user = db.get('SELECT * FROM users WHERE id = ?', req.user.id);
  res.json({ user: publicUser(user) });
}));

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(1000).optional(),
  avatarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

router.patch('/me', requireAuth, handle((req, res) => {
  const data = validate(profileSchema, req.body);
  const current = db.get('SELECT * FROM users WHERE id = ?', req.user.id);
  db.run(
    'UPDATE users SET name = ?, headline = ?, bio = ?, avatar_color = ? WHERE id = ?',
    data.name ?? current.name,
    data.headline ?? current.headline,
    data.bio ?? current.bio,
    data.avatarColor ?? current.avatar_color,
    req.user.id,
  );
  res.json({ user: publicUser(db.get('SELECT * FROM users WHERE id = ?', req.user.id)) });
}));

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'must be at least 8 characters').max(128),
});

router.post('/me/password', requireAuth, handle((req, res) => {
  const data = validate(passwordSchema, req.body);
  const user = db.get('SELECT * FROM users WHERE id = ?', req.user.id);
  if (!bcrypt.compareSync(data.currentPassword, user.password_hash)) {
    throw new HttpError(400, 'Current password is incorrect');
  }
  db.run('UPDATE users SET password_hash = ? WHERE id = ?', bcrypt.hashSync(data.newPassword, 10), user.id);
  res.json({ ok: true });
}));

export default router;
export { publicUser };
