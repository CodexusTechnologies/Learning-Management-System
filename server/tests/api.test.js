import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.DATABASE_FILE = ':memory:';

const { openDatabase, closeDatabase } = await import('../src/db/index.js');
const { seedDatabase } = await import('../src/seed.js');
const { createApp } = await import('../src/app.js');
const request = (await import('supertest')).default;

let app;
const tokens = {};

async function login(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  assert.equal(res.status, 200, res.body.error);
  return res.body.token;
}

before(async () => {
  openDatabase(':memory:');
  seedDatabase();
  app = createApp();
  tokens.student = await login('student@codexus.demo', 'Student@123');
  tokens.instructor = await login('instructor@codexus.demo', 'Instructor@123');
  tokens.admin = await login('admin@codexus.demo', 'Admin@123');
});

after(() => closeDatabase());

const auth = (role) => ({ Authorization: `Bearer ${tokens[role]}` });

describe('health and catalog', () => {
  it('reports health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.body.status, 'ok');
  });

  it('lists published courses with filters', async () => {
    const all = await request(app).get('/api/courses');
    assert.ok(all.body.courses.length >= 10);
    const free = await request(app).get('/api/courses?price=free');
    assert.ok(free.body.courses.every((c) => c.price === 0));
    const search = await request(app).get('/api/courses?search=Flutter');
    assert.equal(search.body.courses.length, 1);
  });

  it('returns course detail with curriculum', async () => {
    const res = await request(app).get('/api/courses/the-complete-full-stack-web-developer-bootcamp');
    assert.equal(res.status, 200);
    assert.ok(res.body.course.curriculum.length > 0);
  });
});

describe('authentication', () => {
  it('registers a new learner and rejects duplicates', async () => {
    const body = { name: 'Test Learner', email: 'new.learner@example.com', password: 'Password123' };
    const res = await request(app).post('/api/auth/register').send(body);
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'student');
    const dup = await request(app).post('/api/auth/register').send(body);
    assert.equal(dup.status, 409);
  });

  it('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'student@codexus.demo', password: 'nope' });
    assert.equal(res.status, 401);
  });

  it('blocks protected routes without a token', async () => {
    const res = await request(app).get('/api/me/dashboard');
    assert.equal(res.status, 401);
  });
});

describe('learning flow', () => {
  it('enrolls, completes lessons, passes a quiz and earns a certificate', async () => {
    const reg = await request(app).post('/api/auth/register').send({ name: 'Flow Tester', email: 'flow@example.com', password: 'Password123' });
    const h = { Authorization: `Bearer ${reg.body.token}` };
    const detail = await request(app).get('/api/courses/productivity-and-deep-work');
    const course = detail.body.course;
    const enroll = await request(app).post(`/api/courses/${course.id}/enroll`).set(h);
    assert.equal(enroll.status, 201);

    let last;
    for (const lesson of course.curriculum.flatMap((s) => s.lessons)) {
      if (lesson.type === 'quiz') {
        const full = await request(app).get(`/api/learn/lessons/${lesson.id}`).set(h);
        assert.ok(full.body.lesson.questions.length > 0);
        assert.equal(full.body.lesson.questions[0].answerIndex, undefined, 'answers must stay hidden');
        // Submit wrong answers first, then the right ones.
        const fail = await request(app).post(`/api/learn/lessons/${lesson.id}/quiz`).set(h).send({ answers: full.body.lesson.questions.map(() => 3) });
        assert.equal(fail.body.passed, false);
        const correct = fail.body.results.map((r) => r.correctIndex);
        last = await request(app).post(`/api/learn/lessons/${lesson.id}/quiz`).set(h).send({ answers: correct });
        assert.equal(last.body.passed, true);
      } else {
        last = await request(app).post(`/api/learn/lessons/${lesson.id}/complete`).set(h);
        assert.equal(last.status, 200);
      }
    }
    assert.equal(last.body.progress.percent, 100);
    assert.match(last.body.certificate, /^CDX-/);

    const verify = await request(app).get(`/api/certificates/${last.body.certificate}`);
    assert.equal(verify.body.certificate.learner, 'Flow Tester');

    const badges = await request(app).get('/api/me/badges').set(h);
    const earned = badges.body.badges.filter((b) => b.earnedAt).map((b) => b.code);
    assert.ok(earned.includes('first_steps'));
    assert.ok(earned.includes('finisher'));
  });

  it('prevents access to lessons without enrollment', async () => {
    const reg = await request(app).post('/api/auth/register').send({ name: 'No Access', email: 'noaccess@example.com', password: 'Password123' });
    const res = await request(app).get('/api/learn/the-complete-full-stack-web-developer-bootcamp').set({ Authorization: `Bearer ${reg.body.token}` });
    assert.equal(res.status, 403);
  });
});

describe('roles', () => {
  it('lets instructors build and publish a course', async () => {
    const created = await request(app).post('/api/instructor/courses').set(auth('instructor')).send({ title: 'Testing Mastery', price: 19 });
    assert.equal(created.status, 201);
    const notReady = await request(app).post(`/api/instructor/courses/${created.body.id}/status`).set(auth('instructor')).send({ status: 'published' });
    assert.equal(notReady.status, 400);
    const course = await request(app).get(`/api/instructor/courses/${created.body.id}`).set(auth('instructor'));
    const sectionId = course.body.course.curriculum[0].id;
    const lesson = await request(app).post(`/api/instructor/sections/${sectionId}/lessons`).set(auth('instructor')).send({
      title: 'Quick check', type: 'quiz', questions: [{ question: '2 + 2?', options: ['3', '4'], answerIndex: 1 }],
    });
    assert.equal(lesson.status, 201);
    const published = await request(app).post(`/api/instructor/courses/${created.body.id}/status`).set(auth('instructor')).send({ status: 'published' });
    assert.equal(published.status, 200);
  });

  it('stops students from using instructor and admin APIs', async () => {
    assert.equal((await request(app).get('/api/instructor/overview').set(auth('student'))).status, 403);
    assert.equal((await request(app).get('/api/admin/overview').set(auth('student'))).status, 403);
  });

  it('gives admins platform analytics and user management', async () => {
    const overview = await request(app).get('/api/admin/overview').set(auth('admin'));
    assert.equal(overview.status, 200);
    assert.equal(overview.body.trends.signups.length, 30);
    const users = await request(app).get('/api/admin/users?role=instructor').set(auth('admin'));
    assert.ok(users.body.users.every((u) => u.role === 'instructor'));
  });
});
