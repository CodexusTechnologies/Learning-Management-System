import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award, BarChart, BookOpen, CheckCircle2, ChevronDown, Clock, FileText, Globe, Infinity as InfinityIcon,
  ListChecks, MessageSquare, PenLine, PlayCircle, Smartphone, Star, Trophy, Users,
} from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { api } from '../lib/api.js';
import { ago, compact, date, duration, money } from '../lib/format.js';
import { Avatar, CourseCover, ErrorState, Loader, Markdown, Progress, Stars, useToast } from '../components/ui.jsx';

export const TYPE_ICON = { video: PlayCircle, article: FileText, quiz: ListChecks, assignment: PenLine };

function Curriculum({ curriculum }) {
  const [open, setOpen] = useState(() => new Set([curriculum[0]?.id]));
  const toggle = (id) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <div>
      {curriculum.map((s, i) => (
        <div key={s.id} className="curriculum-section">
          <button className="curriculum-head" onClick={() => toggle(s.id)}>
            <span className="row gap-sm"><ChevronDown size={18} style={{ transform: open.has(s.id) ? 'none' : 'rotate(-90deg)', transition: '.2s' }} />Section {i + 1}: {s.title}</span>
            <span className="small muted">{s.lessons.length} lessons, {duration(s.lessons.reduce((a, l) => a + l.durationMin, 0))}</span>
          </button>
          {open.has(s.id) && s.lessons.map((l) => {
            const I = TYPE_ICON[l.type];
            return (
              <div key={l.id} className="lesson-row">
                <I size={17} className="type-icon" />
                <span className="grow">{l.title}</span>
                {l.isPreview && <span className="chip chip-accent">Preview</span>}
                <span className="chip cap">{l.type}</span>
                <span className="small muted">{l.durationMin}m</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function ReviewForm({ course, onDone }) {
  const [rating, setRating] = useState(course.myReview?.rating || 5);
  const [comment, setComment] = useState(course.myReview?.comment || '');
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${course.id}/reviews`, { rating, comment });
      toast('Thanks for your review!');
      onDone();
    } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <form className="card card-pad stack gap-sm" onSubmit={submit} style={{ boxShadow: 'none' }}>
      <b>{course.myReview ? 'Update your review' : 'Rate this course'}</b>
      <div className="row gap-xs">
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} onClick={() => setRating(i)} aria-label={`${i} stars`}>
            <Star size={26} color="#f5a524" fill={i <= rating ? '#f5a524' : 'none'} />
          </button>
        ))}
      </div>
      <textarea className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did you like? What could be better?" />
      <div><button className="btn btn-primary btn-sm">Submit review</button></div>
    </form>
  );
}

export default function CourseDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error, reload } = useApi(`/courses/${slug}`, [user?.id]);
  const [busy, setBusy] = useState(false);
  useDocumentTitle(data?.course.title);

  if (loading && !data) return <Loader />;
  if (error) return <ErrorState error={error} />;
  const c = data.course;
  const enrolled = !!c.enrollment;
  const totalLessons = c.curriculum.reduce((a, s) => a + s.lessons.length, 0);
  const quizzes = c.curriculum.flatMap((s) => s.lessons).filter((l) => l.type === 'quiz').length;

  const enroll = async () => {
    if (!user) return navigate('/login', { state: { from: `/courses/${slug}` } });
    setBusy(true);
    try {
      await api.post(`/courses/${c.id}/enroll`);
      toast(`You are enrolled in ${c.title}`);
      navigate(`/learn/${c.slug}`);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  const content = (
    <div className="stack gap-lg fade-in">
      <div className="course-hero">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="row gap-sm wrap">
            {c.category && <Link to={`/courses?category=${c.category.slug}`} className="chip">{c.category.name}</Link>}
            <span className="chip">{c.level}</span>
            {c.featured && <span className="chip" style={{ background: 'var(--cyan)', color: 'var(--navy)' }}>Bestseller</span>}
          </div>
          <h1 className="mt-md">{c.title}</h1>
          <p className="lead">{c.subtitle}</p>
          <div className="course-meta">
            <span><Stars value={c.rating} /> ({compact(c.reviewCount)} ratings)</span>
            <span><Users size={16} />{compact(c.studentCount)} learners</span>
            <span><Clock size={16} />{duration(c.durationMin)}</span>
            <span><Globe size={16} />{c.language}</span>
          </div>
          <div className="row gap-sm mt-md">
            <Avatar name={c.instructor.name} color={c.instructor.avatarColor} size={38} />
            <div><div className="small" style={{ opacity: 0.7 }}>Created by</div><b>{c.instructor.name}</b></div>
          </div>
        </div>
        <div className="buy-card">
          <CourseCover hue={c.coverHue} icon={c.coverIcon} title={c.category?.name} />
          <div className="buy-card-body">
            {enrolled ? (
              <>
                <div className="row between"><b>Your progress</b><span className="small muted">{c.enrollment.progress.done} of {c.enrollment.progress.total} lessons</span></div>
                <Progress value={c.enrollment.progress.percent} size="lg" />
                <Link to={`/learn/${c.slug}`} className="btn btn-primary btn-lg btn-block">
                  <PlayCircle size={18} />{c.enrollment.progress.done ? 'Continue learning' : 'Start course'}
                </Link>
                {c.enrollment.completedAt && <span className="chip chip-success" style={{ alignSelf: 'center' }}><Trophy size={13} />Completed {date(c.enrollment.completedAt)}</span>}
              </>
            ) : (
              <>
                <div className="price">{money(c.price)}</div>
                <button className="btn btn-primary btn-lg btn-block" onClick={enroll} disabled={busy}>{busy ? 'Enrolling...' : c.price ? 'Enroll now' : 'Enroll for free'}</button>
              </>
            )}
            {c.canEdit && <Link to={`/instructor/courses/${c.id}`} className="btn btn-ghost btn-block">Edit in Instructor Studio</Link>}
            <ul className="buy-list">
              <li><BookOpen size={16} />{totalLessons} lessons in {c.curriculum.length} sections</li>
              <li><ListChecks size={16} />{quizzes} auto graded quizzes</li>
              <li><InfinityIcon size={16} />Full lifetime access</li>
              <li><Smartphone size={16} />Learn on mobile and desktop</li>
              <li><Award size={16} />Verifiable certificate of completion</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid-main">
        <div className="stack gap-lg">
          <div className="card card-pad">
            <h2 style={{ marginBottom: 18 }}>What you will learn</h2>
            <ul className="outcomes">{c.outcomes.map((o) => <li key={o}><CheckCircle2 size={18} />{o}</li>)}</ul>
          </div>
          <div className="card card-pad">
            <div className="card-head"><h2>Course content</h2><span className="small muted">{c.curriculum.length} sections, {totalLessons} lessons, {duration(c.durationMin)} total</span></div>
            <Curriculum curriculum={c.curriculum} />
          </div>
          <div className="card card-pad">
            <h2 style={{ marginBottom: 14 }}>Description</h2>
            <Markdown source={c.description} />
            {c.requirements.length > 0 && (
              <>
                <h3 className="mt-lg" style={{ marginBottom: 10 }}>Requirements</h3>
                <ul className="buy-list" style={{ color: 'var(--text)' }}>{c.requirements.map((r) => <li key={r}><CheckCircle2 size={16} color="var(--muted)" />{r}</li>)}</ul>
              </>
            )}
          </div>
          <div className="card card-pad" id="reviews">
            <h2 style={{ marginBottom: 18 }}>Learner reviews</h2>
            <div className="row gap-lg wrap">
              <div className="stack" style={{ alignItems: 'center' }}>
                <div className="rating-big">{Number(c.rating).toFixed(1)}</div>
                <Stars value={c.rating} showValue={false} size={16} />
                <span className="small muted mt-sm">{c.reviewCount} reviews</span>
              </div>
              <div className="rating-bars">
                {c.ratingBreakdown.map((r) => (
                  <div key={r.stars} className="rating-bar">
                    <span className="row gap-xs">{r.stars} <Star size={12} fill="#f5a524" color="#f5a524" /></span>
                    <Progress value={c.reviewCount ? (r.count / c.reviewCount) * 100 : 0} size="sm" />
                    <span className="muted">{r.count}</span>
                  </div>
                ))}
              </div>
            </div>
            {enrolled && <div className="mt-lg"><ReviewForm course={c} onDone={reload} /></div>}
            <div className="mt-md">
              {c.reviews.map((r) => (
                <div key={r.id} className="review">
                  <Avatar name={r.user.name} color={r.user.avatarColor} size={40} />
                  <div className="stack gap-xs">
                    <div className="row gap-sm"><b>{r.user.name}</b><span className="tiny muted">{ago(r.createdAt)}</span></div>
                    <Stars value={r.rating} showValue={false} size={13} />
                    {r.comment && <p>{r.comment}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="stack gap-lg" style={{ position: 'sticky', top: 90 }}>
          <div className="card card-pad stack gap-md">
            <h3>Your instructor</h3>
            <div className="row gap-md">
              <Avatar name={c.instructor.name} color={c.instructor.avatarColor} size={58} />
              <div><b style={{ fontSize: 16 }}>{c.instructor.name}</b><div className="small muted">{c.instructor.headline}</div></div>
            </div>
            <div className="row gap-lg small">
              <span className="row gap-xs"><BarChart size={15} />{c.instructor.courses} courses</span>
              <span className="row gap-xs"><Users size={15} />{compact(c.instructor.students)} learners</span>
            </div>
            <p className="small muted">{c.instructor.bio}</p>
          </div>
          <div className="card card-pad stack gap-sm">
            <h3>Learn together</h3>
            <p className="small muted">Every course includes a discussion board, instructor announcements and a shared leaderboard.</p>
            <div className="row gap-sm small"><MessageSquare size={16} color="var(--brand)" />Ask questions and get instructor answers</div>
            <div className="row gap-sm small"><Trophy size={16} color="var(--brand)" />Earn XP and climb the leaderboard</div>
          </div>
        </div>
      </div>
    </div>
  );

  return user ? content : <div className="container public-page">{content}</div>;
}
