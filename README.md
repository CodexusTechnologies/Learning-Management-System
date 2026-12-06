<p align="center">
  <img src="assets/brand/readme-banner.png" alt="Codexus LMS by Codexus Technologies" width="100%" />
</p>

<h1 align="center">Codexus LMS</h1>

<p align="center">
  <b>The complete learning management system to create, deliver and sell world class online courses.</b><br/>
  Built by <b>Codexus Technologies</b> with one goal: to become the number one LMS in the world.
</p>

<p align="center">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white" />
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" />
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white" />
  <img alt="Docker ready" src="https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white" />
  <img alt="Tests passing" src="https://img.shields.io/badge/tests-11%20passing-12a150" />
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> •
  <a href="#feature-tour">Feature tour</a> •
  <a href="#why-buy-codexus-lms">Why buy</a> •
  <a href="#architecture">Architecture</a> •
  <a href="docs/USER_GUIDE.md">User guide</a> •
  <a href="docs/API.md">API reference</a> •
  <a href="docs/DEPLOYMENT.md">Deployment</a>
</p>

<p align="center">
  <img src="docs/screenshots/01-landing-hero.png" alt="Codexus LMS landing page" width="100%" />
</p>

---

## Table of contents

1. [What is Codexus LMS](#what-is-codexus-lms)
2. [Why buy Codexus LMS](#why-buy-codexus-lms)
3. [Feature tour with screenshots](#feature-tour)
   * [For learners](#for-learners)
   * [For instructors](#for-instructors)
   * [For administrators](#for-administrators)
   * [Dark mode and mobile](#dark-mode-and-mobile)
4. [Complete feature list](#complete-feature-list)
5. [Quick start](#quick-start)
6. [Demo accounts](#demo-accounts)
7. [Architecture](#architecture)
8. [Project structure](#project-structure)
9. [Configuration](#configuration)
10. [Security](#security)
11. [Testing and quality](#testing-and-quality)
12. [Branding and customization](#branding-and-customization)
13. [Roadmap](#roadmap)
14. [Frequently asked questions](#frequently-asked-questions)
15. [License and contact](#license-and-contact)

---

## What is Codexus LMS

Codexus LMS is a modern, full stack learning management system. It gives training companies, universities, corporate academies and independent creators **one polished platform** to:

* **Create** courses with a visual builder for video lessons, rich articles, auto graded quizzes and assignments.
* **Deliver** them through a focused course player with notes, discussions, announcements and progress tracking.
* **Motivate** learners with XP, levels, daily streaks, achievement badges and a live leaderboard.
* **Certify** achievement with beautiful certificates that anyone can verify publicly in seconds.
* **Measure** everything with analytics dashboards for instructors and administrators.

It ships with a complete demo academy (12 courses, 86 lessons, 4 instructors and 32 learners) so you can explore every screen the moment it starts.

---

## Why buy Codexus LMS

| Your challenge | How Codexus LMS solves it |
| :--- | :--- |
| Learners sign up but never finish | Gamification with XP, streaks, levels and badges turns learning into a daily habit. A smart resume button always takes learners back to the exact lesson they stopped at. |
| Certificates are easy to fake | Every certificate has a unique ID and a public verification page. Learners can add it to LinkedIn with one click. |
| Instructors waste time on admin work | Quizzes grade themselves, assignments arrive in one grading inbox, and one announcement reaches every learner instantly. |
| Leaders cannot see what is working | Revenue, enrollments, completion rates, quiz scores, active learners and category performance are visible on live dashboards. |
| Legacy systems look outdated | A fast React interface with light and dark themes, a professional design system and full mobile support. |
| Vendor lock in and data privacy | Self host anywhere. Your data stays in your own database on your own server. |
| Expensive infrastructure | Runs comfortably on a single small server or one Docker container. |

### Business value at a glance

* **Higher completion rates** through gamified progress and clear next steps on every dashboard.
* **Faster course production** because instructors build complete courses, including quizzes, from one screen.
* **Stronger brand trust** thanks to verifiable certificates carrying your logo and colors.
* **Lower total cost of ownership** with a lightweight stack and zero mandatory third party services.
* **Ready to sell** with course pricing, a public catalog, featured courses and revenue reporting.

---

## Feature tour

### For learners

**Personal dashboard.** A greeting, current level, XP, streak and rank, followed by courses in progress, weekly XP chart, pending quizzes and assignments, earned badges, recent activity, announcements and personal recommendations.

<img src="docs/screenshots/06-student-dashboard.png" alt="Learner dashboard" width="100%" />

**Course catalog.** Search by keyword or instructor, filter by category, level and price, and sort by popularity, rating, newest or price.

<img src="docs/screenshots/04-course-catalog.png" alt="Course catalog" width="100%" />

**Course landing page.** Everything a buyer needs to decide: outcomes, full curriculum with preview lessons, requirements, instructor profile, rating breakdown and real learner reviews.

<img src="docs/screenshots/05-course-detail.png" alt="Course detail page" width="100%" />

**Focused course player.** Beautiful typography for articles, code blocks, tables and callouts, a video player that supports YouTube, Vimeo and MP4, a course outline with completion checkmarks, private notes that save automatically, and tabs for Q and A and announcements.

<img src="docs/screenshots/07-course-player.png" alt="Course player" width="100%" />

**Auto graded quizzes.** Instant scoring against a configurable pass mark, color coded answers, explanations for every question, unlimited retries and XP rewards for passing and perfect scores.

<img src="docs/screenshots/25-quiz-results.png" alt="Quiz results" width="100%" />

**Course discussions.** Learners ask questions, classmates reply and instructor answers are highlighted so the best help is easy to find.

<img src="docs/screenshots/08-player-discussions.png" alt="Course discussions" width="100%" />

**My learning.** Every enrolled course with progress, sorted into in progress and completed.

<img src="docs/screenshots/09-my-learning.png" alt="My learning" width="100%" />

**Verifiable certificates.** Issued automatically the moment a learner finishes every lesson. Print, save as PDF, copy the verification link or add it to LinkedIn.

<img src="docs/screenshots/10-certificate.png" alt="Certificate of completion" width="100%" />

Anyone, including employers, can confirm a certificate on the public verification page.

<img src="docs/screenshots/24-verify-certificate.png" alt="Certificate verification" width="100%" />

**Leaderboard.** All time and weekly rankings with a podium, levels, streaks, badges and certificates. The signed in learner is highlighted.

<img src="docs/screenshots/11-leaderboard.png" alt="Leaderboard" width="100%" />

**Profile and achievements.** Edit the public profile, pick an avatar color, change password and browse every badge, earned or locked.

<img src="docs/screenshots/12-profile-badges.png" alt="Profile and badges" width="100%" />

### For instructors

**Instructor Studio.** Revenue, unique learners, average rating and completion rate, an enrollment trend for the last 30 days, course status, items to grade, open questions, every course with key metrics, and the latest reviews.

<img src="docs/screenshots/13-instructor-studio.png" alt="Instructor Studio" width="100%" />

**Visual curriculum builder.** Add sections and lessons of four types (video, article, quiz, assignment), reorder with one click, rename, delete and publish when ready. Course details, pricing, cover color and icon are edited on the same page.

<img src="docs/screenshots/14-course-builder.png" alt="Curriculum builder" width="100%" />

**Quiz editor.** Write questions, add up to eight options, mark the correct answer, add an explanation and set the pass mark.

<img src="docs/screenshots/15-quiz-editor.png" alt="Quiz editor" width="100%" />

**Grading inbox.** Every assignment submission in one place. Give a score out of 100 with written feedback and the learner is notified immediately.

<img src="docs/screenshots/16-grading-inbox.png" alt="Grading inbox" width="100%" />

Instructors can also see every learner's progress and quiz average per course, and send announcements that reach all enrolled learners as notifications.

### For administrators

**Platform overview.** Gross revenue, users, active learners in the last seven days, published courses, completion rate, certificates and average quiz score. Growth charts for enrollments, signups and daily active users, user role distribution, enrollments and revenue by category, top courses and newest members.

<img src="docs/screenshots/17-admin-overview.png" alt="Admin overview" width="100%" />

**User management.** Search and filter users, change roles between learner, instructor and admin, and suspend or restore accounts. Admins cannot accidentally lock themselves out.

<img src="docs/screenshots/18-admin-users.png" alt="User management" width="100%" />

**Catalog management.** See every course from every instructor, feature the best ones on the homepage, open any course in the builder, and manage categories.

<img src="docs/screenshots/19-admin-courses.png" alt="Catalog management" width="100%" />

Admins can also broadcast platform wide announcements to every user.

### Dark mode and mobile

Every screen supports a carefully tuned dark theme and adapts to phones and tablets.

<p>
  <img src="docs/screenshots/20-dark-mode-dashboard.png" alt="Dark mode dashboard" width="49%" />
  <img src="docs/screenshots/21-dark-mode-player.png" alt="Dark mode player" width="49%" />
</p>

<p align="center">
  <img src="docs/screenshots/22-mobile-dashboard.png" alt="Mobile dashboard" width="30%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/23-mobile-course.png" alt="Mobile course page" width="30%" />
</p>

### Public website

A conversion focused landing page with hero, feature grid, featured courses, categories, role sections, a capability comparison, pricing plans and a call to action.

<details>
<summary><b>Show the full landing page</b></summary>
<img src="docs/screenshots/02-landing-full.png" alt="Full landing page" width="100%" />
</details>

<details>
<summary><b>Show the sign in page with one click demo access</b></summary>
<img src="docs/screenshots/03-login.png" alt="Sign in page" width="100%" />
</details>

---

## Complete feature list

### Learning experience
* Course catalog with search, category pills, level, price and sorting filters
* Course landing pages with outcomes, curriculum, requirements, instructor bio, ratings and reviews
* Free preview lessons
* One click enrollment
* Course player with outline, completion checkmarks and progress bar
* Lesson types: video (YouTube, Vimeo, MP4), Markdown articles, quizzes and assignments
* Smart resume to the last lesson visited
* Private auto saving notes per lesson
* Course Q and A with replies and resolved status
* Course and platform announcements
* Course reviews and star ratings

### Assessment and certification
* Multiple choice quizzes with two to eight options per question
* Configurable pass mark per quiz, unlimited attempts, best score tracking
* Correct answers are never sent to the browser before submission
* Explanations shown after grading
* Assignments with written submissions, instructor score and feedback
* Automatic course completion and certificate issue
* Printable certificate with logo, seal, instructor and unique ID
* Public certificate verification page and LinkedIn sharing

### Engagement and gamification
* XP for lessons, quizzes, perfect scores, assignments, reviews, questions and course completion
* Levels with progress toward the next level
* Daily learning streaks
* Eight achievement badges with automatic awarding
* All time and weekly leaderboards
* In app notification center with unread counter

### Teaching tools
* Instructor Studio dashboard with revenue, learners, rating and completion analytics
* Course creation wizard
* Curriculum builder with sections, lessons, reordering and four lesson types
* Quiz question editor
* Course cover designer (color and icon) with no image uploads required
* Draft, published and archived course states with publish validation
* Learner progress table with quiz averages
* Grading inbox
* Course announcements to all enrolled learners

### Administration
* Platform analytics with 30 day trends
* Revenue and enrollments by category
* User search, role management, suspension and restoration
* Course oversight and homepage featuring
* Category management
* Platform wide broadcasts

### Platform
* Role based access control enforced on the server
* Light and dark themes
* Fully responsive layouts
* Single process deployment that serves both the API and the web app
* Automatic demo data on first start
* Docker image and Docker Compose file
* Continuous integration workflow for GitHub Actions

---

## Quick start

### Requirements
* Node.js **22.13 or newer** (the built in `node:sqlite` module is used, so no database server is needed)
* npm 10 or newer

### Run in development

```bash
git clone https://github.com/CodexusTechnologies/Learning-Management-System.git
cd Learning-Management-System
npm install
npm run dev
```

Open **http://localhost:5173**. The API runs on port 4000 and the demo academy is created automatically the first time.

### Run in production on one server

```bash
npm install
npm run build
JWT_SECRET="your_long_random_secret" NODE_ENV=production npm start
```

Open **http://localhost:4000**. The Node server delivers the API and the compiled React app from the same address.

### Run with Docker

```bash
JWT_SECRET="your_long_random_secret" docker compose up --build
```

Data is stored in the `codexus-data` volume so it survives restarts. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for reverse proxy, HTTPS and backup guidance.

### Useful commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the API and the web app with live reload |
| `npm run build` | Builds the optimized web app into `client/dist` |
| `npm start` | Starts the production server |
| `npm run seed` | Resets the database and loads fresh demo data |
| `npm test` | Runs the automated API test suite |

---

## Demo accounts

The sign in page has one click buttons for each role. You can also type the credentials:

| Role | Email | Password |
| :--- | :--- | :--- |
| Learner | `student@codexus.demo` | `Student@123` |
| Instructor | `instructor@codexus.demo` | `Instructor@123` |
| Administrator | `admin@codexus.demo` | `Admin@123` |

> **Important:** change or remove these accounts before going live. Running `SEED_ON_EMPTY=false` prevents demo data from being created on a new database.

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        A[React 18 single page app<br/>React Router, Vite]
    end
    subgraph Server[Node.js 22 server]
        B[Express REST API]
        C[Auth middleware<br/>JWT and roles]
        D[Engagement service<br/>XP, badges, streaks, certificates]
        E[(SQLite database<br/>node:sqlite)]
    end
    A -- HTTPS JSON --> B
    B --> C
    B --> D
    D --> E
    B --> E
```

| Layer | Technology | Why we chose it |
| :--- | :--- | :--- |
| Web app | React 18, React Router 6, Vite 6 | Fast, modern and familiar to most frontend teams |
| Design system | Hand crafted CSS with variables, Plus Jakarta Sans, Lucide icons | Small bundle, full control over the brand, easy theming |
| Charts | Lightweight SVG components written for Codexus LMS | No heavy chart library, crisp at any size |
| API | Express 4, Zod validation | Battle tested and easy to extend |
| Security | bcrypt password hashing, JSON Web Tokens, Helmet, rate limiting | Industry standard protections |
| Database | SQLite through the built in `node:sqlite` module | Zero setup, a single file, simple backups |
| Content | Markdown with DOMPurify sanitizing | Rich lessons without unsafe HTML |
| Delivery | One Node process or one Docker container | Low cost and simple operations |

A deeper explanation of the data model, request flow and engagement engine is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Every endpoint is documented in [docs/API.md](docs/API.md).

---

## Project structure

```text
Learning-Management-System
│
├── assets/brand/             Codexus logos (dark, light, mark) and README banner
├── client/                   React web application
│   ├── public/               Logos and favicons served as static files
│   └── src/
│       ├── components/       Layout, UI kit, charts and icon registry
│       ├── config/site.js    Landing page plans and prices
│       ├── lib/              API client, auth, theme, hooks, formatters
│       ├── pages/            Public, learner, player and certificate pages
│       │   ├── instructor/   Studio, course builder and grading
│       │   └── admin/        Overview, users and catalog management
│       └── styles/           Global design system
├── server/                   Node.js API
│   ├── src/
│   │   ├── db/               Schema and database helpers
│   │   ├── middleware/       Authentication and role checks
│   │   ├── routes/           auth, courses, learning, me, discussions, instructor, admin
│   │   ├── services/         Engagement engine (XP, badges, streaks, certificates)
│   │   ├── app.js            Express application
│   │   ├── index.js          Server entry point
│   │   ├── seed.js           Demo academy generator
│   │   └── seed-data.js      Demo courses, quizzes and people
│   └── tests/                Automated API tests
├── docs/                     Guides, API reference and screenshots
├── .github/workflows/        Continuous integration
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

---

## Configuration

Copy `.env.example` to `.env` and adjust the values.

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `4000` | Port of the API and web server |
| `NODE_ENV` | `development` | Use `production` for live deployments |
| `JWT_SECRET` | development value | **Required in production.** A long random string used to sign sessions |
| `JWT_EXPIRES_IN` | `7d` | How long a sign in stays valid |
| `DATABASE_FILE` | `server/data/codexus.db` | Location of the SQLite database file |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origins, comma separated |
| `SEED_ON_EMPTY` | `true` | Create the demo academy when the database is empty |
| `APP_NAME` | `Codexus LMS` | Name reported by the health endpoint |

---

## Security

* Passwords are hashed with bcrypt and never returned by the API.
* Sessions use signed JSON Web Tokens. The server refuses to start in production without a custom `JWT_SECRET`.
* Every protected route checks the role on the server. Learners cannot reach instructor or admin endpoints, and instructors can only manage their own courses.
* Lesson content and quizzes are only available to enrolled learners, course owners and admins.
* Quiz answers stay on the server until the learner submits.
* All input is validated with Zod schemas and all SQL uses parameterized statements.
* Helmet sets secure HTTP headers and sign in endpoints are rate limited.
* Markdown is sanitized with DOMPurify before it is displayed.
* Suspended users are blocked immediately on their next request.

Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

---

## Testing and quality

```bash
npm test
```

The suite starts a fresh in memory database, loads the demo academy and checks:

* health, catalog filters and course detail
* registration, duplicate emails, wrong passwords and protected routes
* the full learning journey: enroll, complete lessons, fail and pass a quiz, earn a certificate, verify it publicly and unlock badges
* that quiz answers are never exposed before submission
* that lessons are locked without enrollment
* the instructor course building and publishing rules
* that learners cannot access instructor or admin APIs
* admin analytics and user filtering

GitHub Actions runs the tests and a production build on every push and pull request.

---

## Branding and customization

Codexus LMS uses the Codexus Technologies brand by default:

| Token | Value | Usage |
| :--- | :--- | :--- |
| Codexus Navy | `#020181` | Primary buttons, sidebar, headings on certificates |
| Codexus Cyan | `#01FFFF` | Highlights, active navigation, calls to action on dark backgrounds |
| Typeface | Plus Jakarta Sans | All interface text |

<p>
  <img src="assets/brand/codexus-logo-light.png" alt="Logo for light backgrounds" height="60" />
  &nbsp;&nbsp;&nbsp;
  <img src="assets/brand/codexus-mark.png" alt="Logo mark" height="60" />
</p>

To rebrand for a client:

1. Replace the files in `client/public` (`logo-light.png`, `logo-dark.png`, `mark.png`, favicons).
2. Change the color tokens at the top of `client/src/styles/global.css`.
3. Edit plans, prices and highlights in `client/src/config/site.js`. **The prices shipped in this file are placeholders.**
4. Rebuild with `npm run build`.

---

## Roadmap

These items are planned and are **not yet included** in this release:

* Payment gateway checkout (Stripe and PayHere) so paid courses are charged before enrollment. Today, enrollment is open and revenue figures are calculated from course price multiplied by enrollments.
* Video and file uploads to cloud storage
* Single sign on with Google, Microsoft and SAML
* PostgreSQL support for very large deployments
* Cohorts, live classes and calendar scheduling
* SCORM and xAPI import
* Multi language interface
* Mobile apps for iOS and Android

---

## Frequently asked questions

**Do I need a separate database server?**
No. Codexus LMS stores everything in one SQLite file. Back it up by copying the file.

**Can I host it on my own servers?**
Yes. It runs anywhere Node.js 22 or Docker runs, including on premises servers, virtual machines and any cloud provider.

**Can I use my own videos?**
Yes. Paste a YouTube, Vimeo or direct MP4 link into any video lesson.

**How do learners prove their certificate is real?**
Each certificate has an ID such as `CDX-1A2B3C4D-9F8E`. Anyone can enter it on the `/verify` page or open the certificate link to see the verified record.

**Can I change the look to match my brand?**
Yes. See [Branding and customization](#branding-and-customization). Most rebrands take less than an hour.

**Is there a way to try it without installing?**
Run it locally with `npm install` and `npm run dev`, then use the one click demo buttons on the sign in page.

---

## License and contact

Copyright © 2026 **Codexus Technologies**. Released under the terms in [LICENSE](LICENSE).

For licensing, enterprise support, custom features or white label deployments, contact Codexus Technologies through the [GitHub organization](https://github.com/CodexusTechnologies).

<p align="center">
  <img src="assets/brand/codexus-mark.png" alt="Codexus" width="56" /><br/>
  <sub>Made with care by Codexus Technologies</sub>
</p>
