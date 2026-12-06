import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db } from '../db/index.js';
import { HttpError } from '../utils/http.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function readUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = db.get(
      'SELECT id, name, email, role, status, avatar_color, xp, streak FROM users WHERE id = ?',
      payload.sub,
    );
    if (!user || user.status !== 'active') return null;
    return user;
  } catch {
    return null;
  }
}

/** Attaches req.user when a valid token is present, never blocks. */
export function optionalAuth(req, _res, next) {
  req.user = readUser(req);
  next();
}

/** Blocks the request unless a valid token is present. */
export function requireAuth(req, _res, next) {
  req.user = readUser(req);
  if (!req.user) return next(new HttpError(401, 'Please sign in to continue'));
  next();
}

/** Blocks the request unless the signed in user has one of the roles. */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'Please sign in to continue'));
    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission for this action'));
    }
    next();
  };
}
