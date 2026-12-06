import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(__dirname, '..', '..');

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set when NODE_ENV is production');
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'codexus_dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  databaseFile:
    process.env.DATABASE_FILE || path.join(ROOT_DIR, 'server', 'data', 'codexus.db'),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  clientDist: path.join(ROOT_DIR, 'client', 'dist'),
  appName: process.env.APP_NAME || 'Codexus LMS',
};
