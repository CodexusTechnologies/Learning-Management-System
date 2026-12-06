import { config } from './config.js';
import { db, openDatabase } from './db/index.js';
import { createApp } from './app.js';
import { seedDatabase } from './seed.js';

openDatabase();

// First run experience: load the demo catalog when the database is empty.
const userCount = db.get('SELECT COUNT(*) AS n FROM users').n;
if (userCount === 0 && process.env.SEED_ON_EMPTY !== 'false') {
  console.log('Empty database detected, loading demo data...');
  seedDatabase();
}

const app = createApp();
app.listen(config.port, () => {
  console.log(`\n  ${config.appName} API running at http://localhost:${config.port}\n`);
});
