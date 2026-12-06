import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BarChart3, BookOpenCheck, CheckCircle2, ClipboardCheck, Flame, Layers, LayoutDashboard,
  Lock, MessagesSquare, MonitorSmartphone, Moon, PlayCircle, Presentation, ShieldCheck, Sparkles, Trophy, Users, X, Zap,
} from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { compact } from '../lib/format.js';
import { CourseCard, CourseCover, Progress } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import { PLANS } from '../config/site.js';

const FEATURES = [
  { icon: Layers, title: 'Visual Course Builder', text: 'Create sections, video lessons, articles, quizzes and assignments in minutes. Reorder with one click and publish when ready.' },
  { icon: PlayCircle, title: 'Distraction Free Player', text: 'A focused learning player with a course outline, personal notes, progress tracking and smart resume on any device.' },
  { icon: BookOpenCheck, title: 'Auto Graded Quizzes', text: 'Multiple choice assessments with instant scoring, pass marks, unlimited retakes and explanations for every answer.' },
  { icon: ClipboardCheck, title: 'Assignments and Grading', text: 'Learners submit projects, instructors grade with scores and written feedback, and everyone is notified automatically.' },
  { icon: Award, title: 'Verifiable Certificates', text: 'Beautiful certificates are issued on completion with a unique code that anyone can verify publicly in seconds.' },
  { icon: Trophy, title: 'Gamification Engine', text: 'XP points, levels, daily streaks, achievement badges and a live leaderboard keep learners motivated and coming back.' },
  { icon: MessagesSquare, title: 'Community Discussions', text: 'Course Q and A threads where learners help each other and instructor answers are highlighted.' },
  { icon: BarChart3, title: 'Powerful Analytics', text: 'Enrollment trends, completion rates, revenue, quiz performance and active learners at a glance for every role.' },
  { icon: ShieldCheck, title: 'Secure by Design', text: 'Role based access, hashed passwords, signed tokens, rate limiting, input validation and hardened HTTP headers.' },
];

const ROLES = [
  { icon: Sparkles, title: 'For Learners', points: ['Personal dashboard with weekly activity', 'Resume exactly where you stopped', 'Notes saved on every lesson', 'Badges, streaks and levels', 'Shareable certificates'] },
  { icon: Presentation, title: 'For Instructors', points: ['Course builder with quiz editor', 'Student progress and quiz averages', 'Assignment grading inbox', 'Announcements to every learner', 'Revenue and rating insights'] },
  { icon: LayoutDashboard, title: 'For Administrators', points: ['Platform wide analytics', 'User and role management', 'Suspend or promote accounts', 'Feature courses in the catalog', 'Broadcast announcements'] },
];

const COMPARE = [
  ['Modern, fast single page interface', true, false],
  ['Gamification with XP, streaks and badges', true, false],
  ['Publicly verifiable certificates', true, false],
  ['Light and dark themes', true, false],
  ['Built in discussions and announcements', true, true],
  ['Assignment grading with feedback', true, true],
  ['Self hosted, you own your data', true, false],
  ['Runs on a single small server', true, false],
];

export default function Landing() {
  useDocumentTitle('Learn Without Limits');
  const { data: stats } = useApi('/stats');
  const { data: featured } = useApi('/courses?featured=true');
  const { data: cats } = useApi('/categories');

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="fade-in">
            <div className="hero-pill"><span>NEW</span>Gamified learning and verifiable certificates</div>
            <h1>The learning platform built to <em>be number one.</em></h1>
            <p className="lead">Codexus LMS gives academies, companies and universities everything they need to create, deliver and sell world class courses, with an experience learners genuinely love.</p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-accent btn-lg">Start Learning Free <ArrowRight size={18} /></Link>
              <Link to="/courses" className="btn btn-ghost btn-lg">Explore Courses</Link>
            </div>
            <div className="hero-trust">
              <div><b>{compact(stats?.courses)}+</b><span>Expert courses</span></div>
              <div><b>{compact(stats?.lessons)}+</b><span>Lessons and quizzes</span></div>
              <div><b>{compact(stats?.enrollments)}+</b><span>Enrollments</span></div>
              <div><b>{compact(stats?.certificates)}+</b><span>Certificates issued</span></div>
            </div>
          </div>
          <div className="hero-visual fade-in">
            <div className="hero-window">
              <div className="window-bar"><i /><i /><i /></div>
              <div className="window-body">
                <div className="row between">
                  <div><div className="small muted">Welcome back</div><b>Continue your journey</b></div>
                  <span className="chip chip-accent"><Flame size={13} /> 12 day streak</span>
                </div>
                <CourseCover hue={228} icon="Code2" title="Web Development" />
                <b>The Complete Full Stack Web Developer Bootcamp</b>
                <Progress value={64} />
                <div className="row between small muted"><span>9 of 14 lessons</span><span>64% complete</span></div>
              </div>
            </div>
            <div className="float-card one"><span className="badge-medal" style={{ width: 40, height: 40 }}><Trophy size={18} /></span><div><b>Badge unlocked</b><div className="muted tiny">Quiz Master, plus 25 XP</div></div></div>
            <div className="float-card two"><Award size={22} color="#020181" /><div><b>Certificate earned</b><div className="muted tiny">Verified and shareable</div></div></div>
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Everything in one platform</div>
            <h2>Every feature you need to run a world class academy</h2>
            <p>No plugins to install, no patchwork of tools. Codexus LMS ships complete, polished and ready for your brand on day one.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="card feature hoverable">
                <div className="feature-icon"><f.icon size={22} /></div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="row between wrap gap-md" style={{ marginBottom: 30 }}>
            <div>
              <div className="eyebrow">Popular right now</div>
              <h2 style={{ fontSize: 32 }}>Featured courses</h2>
            </div>
            <Link to="/courses" className="btn btn-ghost">Browse the full catalog <ArrowRight size={16} /></Link>
          </div>
          <div className="grid-courses">{featured?.courses.slice(0, 4).map((c) => <CourseCard key={c.id} course={c} />)}</div>
          <div className="cat-grid mt-xl">
            {cats?.categories.slice(0, 10).map((c) => (
              <Link key={c.id} to={`/courses?category=${c.slug}`} className="card cat-card hoverable">
                <div className="feature-icon"><Icon name={c.icon} size={20} /></div>
                <b>{c.name}</b>
                <span className="small muted">{c.courseCount} {c.courseCount === 1 ? 'course' : 'courses'}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="roles">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Three experiences, one system</div>
            <h2>Designed for everyone in your learning organization</h2>
            <p>Each role gets a tailored workspace. Permissions are enforced on the server so data stays where it belongs.</p>
          </div>
          <div className="role-grid">
            {ROLES.map((r) => (
              <div key={r.title} className="card role-card">
                <div className="feature-icon"><r.icon size={22} /></div>
                <h3 style={{ fontSize: 20 }}>{r.title}</h3>
                <ul>{r.points.map((p) => <li key={p}><CheckCircle2 size={17} />{p}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container grid-2" style={{ alignItems: 'center', gap: 50 }}>
          <div>
            <div className="eyebrow">Why teams switch</div>
            <h2 style={{ fontSize: 34 }}>Built for engagement, not just content storage</h2>
            <p className="muted mt-md" style={{ fontSize: 16.5 }}>Traditional systems store files. Codexus LMS creates habits. Learners see their progress, earn rewards and finish what they start, which means better outcomes for your business.</p>
            <div className="stack gap-md mt-lg">
              {[[Zap, 'Lightning fast', 'A modern React interface with instant navigation.'], [MonitorSmartphone, 'Every device', 'Responsive layouts for phones, tablets and desktops.'], [Moon, 'Light and dark', 'Comfortable reading day and night.'], [Lock, 'You own your data', 'Self host anywhere with a single command.']].map(([I, t, d]) => (
                <div key={t} className="row gap-md"><div className="stat-icon tone-navy"><I size={20} /></div><div><b>{t}</b><div className="muted small">{d}</div></div></div>
              ))}
            </div>
          </div>
          <div className="card table-wrap">
            <table className="table compare-table">
              <thead><tr><th>Capability</th><th>Codexus LMS</th><th>Typical legacy LMS</th></tr></thead>
              <tbody>
                {COMPARE.map(([label, a, b]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{a ? <CheckCircle2 size={19} color="var(--success)" /> : <X size={19} color="var(--danger)" />}</td>
                    <td>{b ? <CheckCircle2 size={19} color="var(--success)" /> : <X size={19} color="var(--muted)" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Simple pricing</div>
            <h2>Plans that grow with your academy</h2>
            <p>Start small and scale to millions of learners. Every plan includes the complete feature set.</p>
          </div>
          <div className="pricing-grid">
            {PLANS.map((p) => (
              <div key={p.name} className={`card price-card ${p.popular ? 'popular' : ''}`}>
                {p.popular && <div className="popular-tag">MOST POPULAR</div>}
                <div><h3 style={{ fontSize: 20 }}>{p.name}</h3><p className="muted small mt-sm">{p.description}</p></div>
                <div className="price">{p.price}<span>{p.period}</span></div>
                <ul>{p.features.map((f) => <li key={f}><CheckCircle2 size={17} />{f}</li>)}</ul>
                <Link to="/register" className={`btn ${p.popular ? 'btn-primary' : 'btn-ghost'} btn-block`}>{p.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 60 }}>
        <div className="cta-band">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2>Ready to launch your academy?</h2>
            <p style={{ opacity: 0.85, marginTop: 10, fontSize: 16.5 }}>Try the live demo with ready made learner, instructor and admin accounts.</p>
          </div>
          <div className="row gap-sm wrap" style={{ position: 'relative', zIndex: 1 }}>
            <Link to="/login" className="btn btn-accent btn-lg">Try the Live Demo <ArrowRight size={18} /></Link>
            <Link to="/courses" className="btn btn-lg" style={{ color: '#fff', border: '1px solid rgba(255,255,255,.35)' }}><Users size={18} />Browse Courses</Link>
          </div>
        </div>
      </section>
    </>
  );
}
