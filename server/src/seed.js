import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { closeDatabase, db, openDatabase } from './db/index.js';
import { certificateCode, evaluateBadges, seedBadges, XP_RULES } from './services/engagement.js';
import { CATEGORIES, COURSES, DISCUSSIONS, INSTRUCTORS, QUIZ_BANK, REVIEW_COMMENTS, STUDENT_NAMES } from './seed-data.js';
import { slugify } from './utils/http.js';

/* Deterministic pseudo random generator so every install looks the same. */
let state = 20261206;
const rand = () => ((state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (a, b) => a + Math.floor(rand() * (b - a + 1));

const stamp = (date) => date.toISOString().slice(0, 19).replace('T', ' ');
const daysAgo = (d, h = between(8, 21)) => {
  const date = new Date(Date.now() - d * 86400000);
  date.setUTCHours(h, between(0, 59), between(0, 59));
  return date > new Date() ? new Date(Date.now() - 60000) : date;
};

const COLORS = ['#020181', '#0891b2', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#2563eb', '#0d9488', '#9333ea', '#c2410c'];
const TECH = ['Web Development', 'Data Science', 'Artificial Intelligence', 'Cloud and DevOps', 'Cybersecurity', 'Mobile Development'];

const HANDWRITTEN = {
  'How the Web Really Works': `Every time you open a website, a small miracle of engineering happens in under a second. Understanding this journey is the foundation for everything you will build in this bootcamp.

## The journey of a request

1. **You type a URL.** The browser splits it into a protocol (\`https\`), a domain (\`codexus.com\`) and a path (\`/courses\`).
2. **DNS lookup.** The domain name is translated into an IP address, much like looking up a phone number in a contact list.
3. **Secure connection.** The browser and server perform a TLS handshake so that everything you send is encrypted.
4. **HTTP request.** The browser asks the server for a resource with a method such as \`GET\` or \`POST\`.
5. **Response.** The server answers with a status code, headers and a body, usually HTML.
6. **Rendering.** The browser parses HTML, loads CSS and JavaScript, builds the DOM and paints pixels on your screen.

> **Key idea:** the web is a conversation. The client asks, the server answers. Everything else is detail.

## A real HTTP exchange

\`\`\`http
GET /courses HTTP/1.1
Host: codexus.com
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=600
\`\`\`

## Status codes you will meet every day

| Code | Meaning | When you see it |
| --- | --- | --- |
| 200 | OK | Everything worked |
| 301 | Moved Permanently | A page has a new address |
| 404 | Not Found | The resource does not exist |
| 500 | Server Error | Something broke on the server |

## Frontend versus backend

The **frontend** is everything that runs in the browser: HTML for structure, CSS for style and JavaScript for behavior. The **backend** runs on servers: it stores data, applies business rules and returns responses. In this bootcamp you will master both.

## Try it yourself

Open your browser developer tools, switch to the **Network** tab and reload this page. Click the first request and find the status code, the response headers and the time it took. Write what you discover in the notes panel on the right.`,
};

function articleContent(title, course) {
  if (HANDWRITTEN[title]) return HANDWRITTEN[title];
  const tech = TECH.includes(course.category);
  const code = tech
    ? `\n## Example\n\n\`\`\`${course.category === 'Data Science' || course.category === 'Artificial Intelligence' ? 'python' : 'javascript'}\n${
      course.category === 'Data Science' || course.category === 'Artificial Intelligence'
        ? `# ${title}\nimport pandas as pd\n\ndf = pd.read_csv("learners.csv")\nsummary = df.groupby("country")["hours"].mean().sort_values(ascending=False)\nprint(summary.head())`
        : `// ${title}\nasync function loadCourses() {\n  const response = await fetch('/api/courses');\n  const { courses } = await response.json();\n  return courses.filter((course) => course.rating >= 4.5);\n}`
    }\n\`\`\`\n`
    : '';
  return `In this lesson we explore **${title.toLowerCase()}** and why it matters for anyone taking *${course.title}*. By the end you will be able to explain the core ideas and apply them in your own work.

## Why this matters

Professionals who master this topic make better decisions faster. It connects directly to the outcomes of this course: ${course.outcomes.slice(0, 2).map((o) => o.toLowerCase()).join(' and ')}.

## Key ideas

* **Start with the fundamentals.** Understand the vocabulary and the problem being solved before reaching for tools.
* **Learn by doing.** Every concept here is followed by a short practical exercise.
* **Think in systems.** Notice how this lesson connects to what you learned earlier and what comes next.
* **Measure your progress.** Use the quiz at the end of the section to confirm your understanding.
${code}
> **Pro tip:** write a one sentence summary of this lesson in the notes panel. Explaining an idea in your own words is the fastest way to remember it.

## Summary

You now understand the essentials of ${title.toLowerCase()}. Mark this lesson complete to earn XP and continue your learning streak.`;
}

function assignmentBrief(title, course) {
  return `## Your mission

Apply everything you have learned in *${course.title}* to a realistic project. This assignment is reviewed personally by your instructor.

## Deliverables

1. A short description of the problem you chose and why it matters
2. Your solution, with a link to your work (repository, design file or document)
3. A reflection on what you would improve with more time

## Grading rubric

| Criteria | Weight |
| --- | --- |
| Correctness and completeness | 40 percent |
| Quality and clarity | 30 percent |
| Creativity | 15 percent |
| Reflection | 15 percent |

Submit your answer in the box below. You will receive a grade and written feedback.`;
}

function videoSummary(title, course) {
  return `## About this video

In this video your instructor walks through **${title.toLowerCase()}** step by step, with live examples from *${course.title}*.

### In this lesson

* The big picture and why it matters
* A guided walkthrough with real examples
* Common mistakes and how to avoid them

Take notes as you watch, then mark the lesson complete to keep your streak alive.`;
}

const SAMPLE_VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

export function seedDatabase() {
  seedBadges();
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const instructorHash = bcrypt.hashSync('Instructor@123', 10);
  const studentHash = bcrypt.hashSync('Student@123', 10);

  db.transaction(() => {
    const catIds = {};
    for (const c of CATEGORIES) {
      catIds[c.name] = Number(db.run('INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)', c.name, slugify(c.name), c.icon).lastInsertRowid);
    }

    const newUser = (name, email, hash, role, created, extra = {}) => Number(db.run(
      'INSERT INTO users (name, email, password_hash, role, headline, bio, avatar_color, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      name, email, hash, role, extra.headline || '', extra.bio || '', extra.color || pick(COLORS), stamp(created),
    ).lastInsertRowid);

    const adminId = newUser('Codexus Admin', 'admin@codexus.demo', adminHash, 'admin', daysAgo(120), { headline: 'Platform Administrator', color: '#020181' });
    const instructorIds = INSTRUCTORS.map((ins, i) => newUser(ins.name, ins.email, instructorHash, 'instructor', daysAgo(110 - i * 5), { headline: ins.headline, bio: ins.bio, color: COLORS[i + 1] }));
    const studentIds = STUDENT_NAMES.map((name, i) => {
      const email = i === 0 ? 'student@codexus.demo' : `${slugify(name).replace(/-/g, '.')}@example.com`;
      const headline = pick(['Aspiring software engineer', 'Data analyst in training', 'Product designer', 'Marketing specialist', 'Computer science undergraduate', 'Career switcher', 'Team lead', 'Cloud enthusiast']);
      return newUser(name, email, studentHash, 'student', i === 0 ? daysAgo(75) : daysAgo(between(1, 95)), { headline });
    });

    /* Courses, curriculum and quizzes */
    const courseRows = COURSES.map((c, ci) => {
      const created = daysAgo(100 - ci * 4);
      const courseId = Number(db.run(
        `INSERT INTO courses (title, slug, subtitle, description, category_id, instructor_id, level, language, price, cover_hue, cover_icon, outcomes, requirements, status, featured, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'English', ?, ?, ?, ?, ?, 'published', ?, ?, ?)`,
        c.title, slugify(c.title), c.subtitle,
        `${c.subtitle}\n\nThis course is designed by industry practitioners and follows a proven learning path: short focused lessons, practical exercises, knowledge checks and a final project reviewed by your instructor. Learn at your own pace on any device, track your progress, join the community discussion and earn a verifiable certificate when you finish.`,
        catIds[c.category], instructorIds[c.instructor], c.level, c.price, c.hue, c.icon,
        JSON.stringify(c.outcomes), JSON.stringify(c.requirements), c.featured ? 1 : 0, stamp(created), stamp(daysAgo(between(1, 20))),
      ).lastInsertRowid);

      const lessons = [];
      c.sections.forEach((s, si) => {
        const sectionId = Number(db.run('INSERT INTO sections (course_id, title, position) VALUES (?, ?, ?)', courseId, s.title, si).lastInsertRowid);
        s.lessons.forEach((l, li) => {
          const content = l.type === 'assignment' ? assignmentBrief(l.title, c) : l.type === 'video' ? videoSummary(l.title, c) : l.type === 'quiz' ? 'Answer every question, then submit to see your score and detailed explanations. You need 60 percent to pass.' : articleContent(l.title, c);
          const lessonId = Number(db.run(
            `INSERT INTO lessons (section_id, course_id, title, type, content, video_url, duration_min, position, is_preview, pass_mark)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 60)`,
            sectionId, courseId, l.title, l.type, content, l.type === 'video' ? SAMPLE_VIDEO : '', l.duration, li, l.preview ? 1 : 0,
          ).lastInsertRowid);
          if (l.type === 'quiz') {
            const key = Object.keys(QUIZ_BANK).find((k) => l.title.includes(k));
            (QUIZ_BANK[key] || []).forEach(([question, options, answer, explanation], qi) => {
              db.run('INSERT INTO quiz_questions (lesson_id, question, options, answer_index, explanation, position) VALUES (?, ?, ?, ?, ?, ?)',
                lessonId, question, JSON.stringify(options), answer, explanation, qi);
            });
          }
          lessons.push({ id: lessonId, type: l.type, title: l.title });
        });
      });
      return { id: courseId, ...c, lessons, instructorId: instructorIds[c.instructor], created };
    });

    /* Learner activity */
    const addActivity = (userId, type, when, meta = {}) => {
      db.run('INSERT INTO activity (user_id, type, meta, xp, created_at) VALUES (?, ?, ?, ?, ?)', userId, type, JSON.stringify(meta), XP_RULES[type] || 0, stamp(when));
    };

    const enroll = (userId, course, enrolledDaysAgo, fraction, opts = {}) => {
      const enrolledAt = daysAgo(enrolledDaysAgo);
      db.run('INSERT INTO enrollments (user_id, course_id, enrolled_at) VALUES (?, ?, ?)', userId, course.id, stamp(enrolledAt));
      addActivity(userId, 'enrolled', enrolledAt, { courseId: course.id });
      const count = Math.round(course.lessons.length * fraction);
      let last = null;
      course.lessons.slice(0, count).forEach((lesson, i) => {
        const when = daysAgo(Math.max(0, Math.round(enrolledDaysAgo - ((i + 1) / course.lessons.length) * enrolledDaysAgo)));
        if (lesson.type === 'quiz') {
          const total = db.get('SELECT COUNT(*) n FROM quiz_questions WHERE lesson_id = ?', lesson.id).n;
          const score = opts.perfect ? total : Math.max(Math.ceil(total * 0.6), total - between(0, 1));
          db.run('INSERT INTO quiz_attempts (user_id, lesson_id, score, total, passed, answers, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)', userId, lesson.id, score, total, '[]', stamp(when));
          addActivity(userId, 'quiz_passed', when, { lessonId: lesson.id });
          if (score === total) addActivity(userId, 'quiz_perfect', when, { lessonId: lesson.id });
        }
        if (lesson.type === 'assignment') {
          const graded = rand() > 0.55;
          db.run(`INSERT INTO submissions (user_id, lesson_id, course_id, content, grade, feedback, status, submitted_at, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            userId, lesson.id, course.id,
            'I built a complete solution following the brief. My work is available at https://github.com/example/project. I focused on clean structure, documentation and testing. With more time I would improve performance and add more automated tests.',
            graded ? between(78, 98) : null, graded ? 'Excellent work. Clear structure and thoughtful reflection. Next time add a few more tests.' : '',
            graded ? 'graded' : 'submitted', stamp(when), graded ? stamp(when) : null);
          addActivity(userId, 'assignment_submitted', when, { lessonId: lesson.id });
        }
        db.run('INSERT INTO lesson_progress (user_id, lesson_id, course_id, completed_at) VALUES (?, ?, ?, ?)', userId, lesson.id, course.id, stamp(when));
        addActivity(userId, 'lesson_completed', when, { lessonId: lesson.id, courseId: course.id });
        last = lesson.id;
      });
      db.run('UPDATE enrollments SET last_lesson_id = ? WHERE user_id = ? AND course_id = ?', last, userId, course.id);
      if (count === course.lessons.length && count > 0) {
        const done = daysAgo(Math.max(0, between(0, Math.floor(enrolledDaysAgo / 3))));
        db.run('UPDATE enrollments SET completed_at = ? WHERE user_id = ? AND course_id = ?', stamp(done), userId, course.id);
        db.run('INSERT INTO certificates (user_id, course_id, code, issued_at) VALUES (?, ?, ?, ?)', userId, course.id, certificateCode(), stamp(done));
        addActivity(userId, 'course_completed', done, { courseId: course.id });
      }
      if (opts.review || (fraction > 0.3 && rand() > 0.35)) {
        const r = rand();
        const rating = opts.rating || (r > 0.42 ? 5 : r > 0.1 ? 4 : 3);
        db.run('INSERT INTO reviews (user_id, course_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)', userId, course.id, rating, pick(REVIEW_COMMENTS), stamp(daysAgo(between(0, enrolledDaysAgo))));
        addActivity(userId, 'review_posted', daysAgo(between(0, 5)));
      }
    };

    // The showcase learner used for demos and screenshots.
    const demo = studentIds[0];
    const byTitle = (t) => courseRows.find((c) => c.title.startsWith(t));
    enroll(demo, byTitle('Productivity'), 40, 1, { perfect: true, review: true, rating: 5 });
    enroll(demo, byTitle('The Complete Full Stack'), 11, 0.6, { review: true, rating: 5 });
    enroll(demo, byTitle('Generative AI'), 7, 0.4);
    enroll(demo, byTitle('UI and UX'), 5, 0.25);
    enroll(demo, byTitle('SQL and Database'), 3, 0.1);

    studentIds.slice(1).forEach((uid) => {
      const courses = [...courseRows].sort(() => rand() - 0.5).slice(0, between(2, 6));
      courses.forEach((course) => enroll(uid, course, between(1, 70), pick([0, 0.15, 0.3, 0.5, 0.7, 0.9, 1, 1])));
    });

    // Keep a few fresh submissions in every grading inbox for the demo.
    db.run(`UPDATE submissions SET status = 'submitted', grade = NULL, feedback = '', graded_at = NULL
            WHERE id IN (SELECT id FROM submissions ORDER BY submitted_at DESC LIMIT 9)`);

    /* Streaks and XP */
    const today = new Date().toISOString().slice(0, 10);
    studentIds.forEach((uid, i) => {
      const xp = db.get('SELECT COALESCE(SUM(xp), 0) n FROM activity WHERE user_id = ?', uid).n;
      const streak = i === 0 ? 12 : between(0, 21);
      db.run('UPDATE users SET xp = ?, streak = ?, last_active_date = ? WHERE id = ?', xp, streak, streak ? today : null, uid);
    });

    /* Community */
    courseRows.slice(0, 6).forEach((course) => {
      const learners = db.all('SELECT user_id FROM enrollments WHERE course_id = ?', course.id).map((r) => r.user_id);
      if (!learners.length) return;
      DISCUSSIONS.forEach(([title, body, replies], di) => {
        const when = daysAgo(between(1, 25));
        const id = Number(db.run('INSERT INTO discussions (course_id, user_id, title, body, resolved, created_at) VALUES (?, ?, ?, ?, ?, ?)', course.id, pick(learners), title, body, di === 1 ? 1 : 0, stamp(when)).lastInsertRowid);
        replies.forEach((reply, ri) => {
          const author = ri === replies.length - 1 ? course.instructorId : pick(learners);
          db.run('INSERT INTO replies (discussion_id, user_id, body, created_at) VALUES (?, ?, ?, ?)', id, author, reply, stamp(daysAgo(between(0, 1))));
        });
      });
      db.run('INSERT INTO announcements (course_id, author_id, title, body, created_at) VALUES (?, ?, ?, ?, ?)', course.id, course.instructorId,
        'New bonus lesson added', `I just added fresh material to ${course.title} based on your feedback. Enjoy and keep the questions coming!`, stamp(daysAgo(between(1, 6))));
    });
    db.run('INSERT INTO announcements (course_id, author_id, title, body, created_at) VALUES (NULL, ?, ?, ?, ?)', adminId,
      'Welcome to the new Codexus LMS experience', 'Gamified learning, verifiable certificates and a faster course player are now live for everyone. Happy learning!', stamp(daysAgo(2)));

    /* Notifications for the demo learner */
    [['Badge unlocked: On Fire', 'You learned seven days in a row.', '/profile'], ['New reply to your question', 'Best way to practice after each section?', ''], ['Assignment reminder', 'Your capstone project is waiting for you.', '/my-learning']]
      .forEach(([t, b, l]) => db.run('INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)', demo, t, b, l));
  });

  // Badge rules award XP and notifications, run them after the main data exists.
  db.all("SELECT id FROM users WHERE role = 'student'").forEach((u) => evaluateBadges(u.id));
  db.run("UPDATE notifications SET is_read = 1 WHERE user_id != (SELECT id FROM users WHERE email = 'student@codexus.demo')");

  const counts = db.get(`SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM courses) AS courses,
                          (SELECT COUNT(*) FROM lessons) AS lessons, (SELECT COUNT(*) FROM enrollments) AS enrollments`);
  console.log(`Seeded ${counts.users} users, ${counts.courses} courses, ${counts.lessons} lessons, ${counts.enrollments} enrollments.`);
}

// Running `npm run seed` resets the database and loads fresh demo data.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(config.databaseFile + suffix, { force: true });
  openDatabase();
  seedDatabase();
  closeDatabase();
}
