import { Link } from 'react-router-dom';
import {
  Award, BookOpen, CheckCircle2, Clock, Flame, GraduationCap, ListChecks, Megaphone, PenLine, PlayCircle, Star,
  Trophy, UserPlus, Zap, MessageSquare,
} from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { ago, duration, greeting, levelFor, number } from '../lib/format.js';
import { CourseCard, CourseCover, Empty, ErrorState, Loader, Progress, Ring, StatCard } from '../components/ui.jsx';
import { BarChart } from '../components/Charts.jsx';
import Icon from '../components/Icon.jsx';

const ACTIVITY = {
  lesson_completed: { label: 'Completed a lesson', icon: CheckCircle2, tone: 'tone-green' },
  quiz_passed: { label: 'Passed a quiz', icon: ListChecks, tone: 'tone-navy' },
  quiz_perfect: { label: 'Perfect quiz score', icon: Star, tone: 'tone-orange' },
  course_completed: { label: 'Completed a course', icon: Trophy, tone: 'tone-violet' },
  enrolled: { label: 'Enrolled in a course', icon: UserPlus, tone: 'tone-cyan' },
  assignment_submitted: { label: 'Submitted an assignment', icon: PenLine, tone: 'tone-navy' },
  review_posted: { label: 'Reviewed a course', icon: Star, tone: 'tone-orange' },
  discussion_posted: { label: 'Asked a question', icon: MessageSquare, tone: 'tone-cyan' },
  discussion_replied: { label: 'Helped a classmate', icon: MessageSquare, tone: 'tone-cyan' },
};

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { data, loading, error } = useApi('/me/dashboard');
  if (loading && !data) return <Loader />;
  if (error) return <ErrorState error={error} />;
  const { stats, weekly, courses, recent, recommended, announcements, badges, upNext } = data;
  const lvl = levelFor(stats.xp);
  const inProgress = courses.filter((c) => !c.completedAt);
  const weeklyTotal = weekly.reduce((s, d) => s + d.xp, 0);

  return (
    <div className="stack gap-lg fade-in">
      <div className="welcome">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1>{greeting()}, {user.name.split(' ')[0]}!</h1>
          <p>You are on a <b>{stats.streak} day streak</b>. Keep it going with one lesson today.</p>
          <div className="row gap-sm mt-md wrap">
            {inProgress[0] && <Link to={`/learn/${inProgress[0].slug}`} className="btn btn-accent"><PlayCircle size={17} />Resume learning</Link>}
            <Link to="/courses" className="btn" style={{ color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>Find a new course</Link>
          </div>
        </div>
        <div className="row gap-lg" style={{ position: 'relative', zIndex: 1 }}>
          <div className="stack" style={{ alignItems: 'center', gap: 6 }}>
            <Ring value={lvl.progress} size={96} stroke={9}><div style={{ fontSize: 12, opacity: 0.8 }}>LEVEL</div><div style={{ fontSize: 26 }}>{lvl.level}</div></Ring>
            <span className="tiny" style={{ opacity: 0.8 }}>{lvl.toNext} XP to next level</span>
          </div>
          <div className="stack gap-sm">
            <div className="row gap-sm"><Zap size={18} color="var(--cyan)" /><b>{number(stats.xp)} XP</b></div>
            <div className="row gap-sm"><Flame size={18} color="#ffb547" /><b>{stats.streak} day streak</b></div>
            <div className="row gap-sm"><Trophy size={18} color="#ffd479" /><b>Rank #{stats.rank}</b></div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={BookOpen} label="Courses enrolled" value={stats.enrolled} tone="navy" />
        <StatCard icon={GraduationCap} label="Courses completed" value={stats.completed} tone="green" />
        <StatCard icon={Award} label="Certificates earned" value={stats.certificates} tone="violet" />
        <StatCard icon={Clock} label="Time learned" value={duration(stats.minutesLearned)} tone="orange" />
      </div>

      <div className="grid-main">
        <div className="stack gap-lg">
          <div className="card card-pad">
            <div className="card-head"><h2>Continue learning</h2><Link to="/my-learning" className="link-btn">View all</Link></div>
            {inProgress.length === 0 ? (
              <Empty title="No courses in progress" action={<Link to="/courses" className="btn btn-primary">Explore courses</Link>}>Enroll in a course to start building your skills.</Empty>
            ) : (
              <div className="stack gap-sm">
                {inProgress.slice(0, 4).map((c) => (
                  <Link key={c.id} to={`/learn/${c.slug}`} className="continue-card">
                    <CourseCover hue={c.coverHue} icon={c.coverIcon} size="sm" />
                    <div className="grow stack gap-xs">
                      <b>{c.title}</b>
                      <div className="row gap-sm"><Progress value={c.progress.percent} size="sm" /><span className="small muted" style={{ whiteSpace: 'nowrap' }}>{c.progress.percent}%</span></div>
                      <span className="tiny muted">{c.progress.done} of {c.progress.total} lessons, {c.instructor.name}</span>
                    </div>
                    <span className="btn btn-soft btn-sm hide-sm"><PlayCircle size={15} />Resume</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="grid-2">
            <div className="card card-pad">
              <div className="card-head"><h3>This week</h3><span className="chip chip-success">+{weeklyTotal} XP</span></div>
              <BarChart height={190} data={weekly.map((d) => ({ label: new Date(`${d.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }), value: d.xp }))} />
            </div>
            <div className="card card-pad">
              <div className="card-head"><h3>Up next</h3><ListChecks size={18} color="var(--muted)" /></div>
              {upNext.length === 0 ? <p className="muted small">No pending quizzes or assignments. Nice work!</p> : (
                <div className="stack">
                  {upNext.map((u) => (
                    <Link key={u.lessonId} to={`/learn/${u.courseSlug}?lesson=${u.lessonId}`} className="activity-item">
                      <div className="activity-icon tone-navy">{u.title.toLowerCase().includes('project') || u.title.toLowerCase().includes('capstone') ? <PenLine size={16} /> : <ListChecks size={16} />}</div>
                      <div className="grow"><b className="small">{u.title}</b><div className="tiny muted">{u.courseTitle}</div></div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="row between" style={{ marginBottom: 16 }}><h2>Recommended for you</h2><Link to="/courses" className="link-btn">Browse catalog</Link></div>
            <div className="grid-courses">{recommended.slice(0, 3).map((c) => <CourseCard key={c.id} course={c} />)}</div>
          </div>
        </div>

        <div className="stack gap-lg">
          <div className="card card-pad">
            <div className="card-head"><h3>Achievements</h3><Link to="/profile" className="link-btn">All badges</Link></div>
            {badges.length === 0 ? <p className="muted small">Complete your first lesson to unlock a badge.</p> : (
              <div className="badge-grid">
                {badges.slice(0, 6).map((b) => (
                  <div key={b.code} className="badge-tile" title={b.description}>
                    <div className="badge-medal"><Icon name={b.icon} size={22} /></div>
                    <b className="tiny">{b.name}</b>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card card-pad">
            <div className="card-head"><h3>Recent activity</h3></div>
            {recent.map((a, i) => {
              const meta = ACTIVITY[a.type] || ACTIVITY.lesson_completed;
              return (
                <div key={i} className="activity-item">
                  <div className={`activity-icon ${meta.tone}`}><meta.icon size={16} /></div>
                  <div className="grow"><b className="small">{meta.label}</b><div className="tiny muted">{ago(a.createdAt)}</div></div>
                  {a.xp > 0 && <span className="xp-tag">+{a.xp} XP</span>}
                </div>
              );
            })}
          </div>
          <div className="card card-pad">
            <div className="card-head"><h3>Announcements</h3><Megaphone size={18} color="var(--muted)" /></div>
            <div className="stack gap-md">
              {announcements.map((a) => (
                <div key={a.id} className="stack gap-xs">
                  <b className="small">{a.title}</b>
                  <p className="small muted clamp-2">{a.body}</p>
                  <span className="tiny muted">{a.course ? a.course.title : 'Platform update'}, {ago(a.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
