import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Award, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Megaphone, MessageSquare, PanelRight,
  Play, RotateCcw, Send, Sparkles, StickyNote, XCircle,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useDocumentTitle } from '../lib/hooks.js';
import { ago, date } from '../lib/format.js';
import { Avatar, CourseCover, ErrorState, Loader, Markdown, Modal, Progress, Tabs, useToast } from '../components/ui.jsx';
import { TYPE_ICON } from './CourseDetail.jsx';

function VideoPlayer({ url, hue }) {
  const [playing, setPlaying] = useState(false);
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  return (
    <div className="video-frame">
      {playing ? (
        yt ? <iframe src={`https://www.youtube.com/embed/${yt[1]}?autoplay=1`} title="Lesson video" allow="autoplay; fullscreen" allowFullScreen />
          : vimeo ? <iframe src={`https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`} title="Lesson video" allow="autoplay; fullscreen" allowFullScreen />
            : <video src={url} controls autoPlay />
      ) : (
        <div className="video-poster" onClick={() => setPlaying(true)} role="button" aria-label="Play video" style={{ background: `radial-gradient(circle at 80% 20%, hsla(${hue + 40},90%,65%,.5), transparent 45%), linear-gradient(135deg, #01013d, hsl(${hue},80%,30%))` }}>
          <div className="play-btn"><Play size={34} fill="currentColor" /></div>
        </div>
      )}
    </div>
  );
}

function Quiz({ lesson, onPassed }) {
  const [answers, setAnswers] = useState(() => lesson.questions.map(() => -1));
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const top = useRef();

  const submit = async () => {
    setBusy(true);
    try {
      const r = await api.post(`/learn/lessons/${lesson.id}/quiz`, { answers });
      setResult(r);
      top.current?.scrollIntoView({ behavior: 'smooth' });
      if (r.passed) onPassed(r);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  const retry = () => { setResult(null); setAnswers(lesson.questions.map(() => -1)); };
  const answered = answers.filter((a) => a >= 0).length;

  return (
    <div ref={top}>
      {result && (
        <div className={`result-banner ${result.passed ? 'pass' : 'fail'}`}>
          <div className="celebrate-icon" style={{ width: 70, height: 70, margin: 0, borderRadius: 22 }}>
            {result.passed ? <Award size={34} /> : <RotateCcw size={30} />}
          </div>
          <div className="grow">
            <h2>{result.passed ? 'Great job, you passed!' : 'Almost there, try again'}</h2>
            <p className="muted mt-sm">You scored {result.score} of {result.total} ({result.percent}%). The pass mark is {result.passMark}%.{result.xp ? ` You earned ${result.xp} XP.` : ''}</p>
          </div>
          {!result.passed && <button className="btn btn-primary" onClick={retry}><RotateCcw size={16} />Retry quiz</button>}
        </div>
      )}
      {!result && lesson.attempts?.count > 0 && (
        <div className="alert alert-info" style={{ marginBottom: 18 }}>You have taken this quiz {lesson.attempts.count} times. Best score: {lesson.attempts.bestPercent}%.</div>
      )}
      {lesson.questions.map((q, qi) => {
        const r = result?.results[qi];
        return (
          <div key={q.id} className="card quiz-q">
            <div className="row gap-sm small muted" style={{ fontWeight: 700 }}>QUESTION {qi + 1} OF {lesson.questions.length}</div>
            <h3 style={{ fontSize: 17, marginTop: 8 }}>{q.question}</h3>
            {q.options.map((opt, oi) => {
              let cls = answers[qi] === oi ? 'selected' : '';
              if (r) cls = oi === r.correctIndex ? 'correct' : oi === r.selected ? 'wrong' : '';
              return (
                <button key={oi} className={`quiz-option ${cls}`} disabled={!!result} onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}>
                  <span className="quiz-letter">{String.fromCharCode(65 + oi)}</span>
                  <span className="grow">{opt}</span>
                  {r && oi === r.correctIndex && <CheckCircle2 size={19} color="var(--success)" />}
                  {r && oi === r.selected && !r.correct && <XCircle size={19} color="var(--danger)" />}
                </button>
              );
            })}
            {r?.explanation && <div className="alert alert-info mt-md"><Sparkles size={16} />{r.explanation}</div>}
          </div>
        );
      })}
      {!result && (
        <div className="row between mt-lg">
          <span className="muted small">{answered} of {lesson.questions.length} answered</span>
          <button className="btn btn-primary btn-lg" disabled={busy || answered < lesson.questions.length} onClick={submit}>{busy ? 'Grading...' : 'Submit answers'}</button>
        </div>
      )}
    </div>
  );
}

function Assignment({ lesson, onSubmitted }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const s = lesson.submission;
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api.post(`/learn/lessons/${lesson.id}/submission`, { content: text });
      toast('Assignment submitted. Your instructor has been notified.');
      onSubmitted(r);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="stack gap-md">
      <Markdown source={lesson.content} />
      {s ? (
        <div className="card card-pad stack gap-sm">
          <div className="row between">
            <b>Your submission</b>
            {s.status === 'graded' ? <span className="chip chip-success">Graded: {s.grade} / 100</span> : <span className="chip chip-warning">Awaiting review</span>}
          </div>
          <div className="submission-content">{s.content}</div>
          {s.feedback && <div className="alert alert-success" style={{ alignItems: 'flex-start' }}><MessageSquare size={16} /><span><b>Instructor feedback:</b> {s.feedback}</span></div>}
          <span className="tiny muted">Submitted {date(s.submittedAt)}</span>
        </div>
      ) : (
        <div className="card card-pad stack gap-sm">
          <b>Submit your work</b>
          <textarea className="textarea" style={{ minHeight: 180 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe your solution and include links to your work..." />
          <div className="row between">
            <span className="tiny muted">{text.length} characters</span>
            <button className="btn btn-primary" disabled={busy || text.trim().length < 10} onClick={submit}><Send size={16} />Submit assignment</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Notes({ lessonId, initial }) {
  const [body, setBody] = useState(initial);
  const [saved, setSaved] = useState(true);
  useEffect(() => { setBody(initial); setSaved(true); }, [lessonId, initial]);
  useEffect(() => {
    if (saved) return undefined;
    const t = setTimeout(() => api.put(`/learn/lessons/${lessonId}/note`, { body }).then(() => setSaved(true)), 700);
    return () => clearTimeout(t);
  }, [body, saved, lessonId]);
  return (
    <div className="pad stack gap-sm" style={{ height: '100%' }}>
      <div className="row between"><b>My notes</b><span className="tiny muted">{saved ? 'Saved' : 'Saving...'}</span></div>
      <textarea className="textarea" style={{ minHeight: 320, flex: 1 }} value={body} onChange={(e) => { setBody(e.target.value); setSaved(false); }} placeholder="Write key ideas, questions and reminders for this lesson. Notes are private and saved automatically." />
    </div>
  );
}

function Discussions({ courseId }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ title: '', body: '' });
  const [replyTo, setReplyTo] = useState({});
  const toast = useToast();
  const load = () => api.get(`/courses/${courseId}/discussions`).then(setData).catch(() => {});
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const post = async (e) => {
    e.preventDefault();
    try { await api.post(`/courses/${courseId}/discussions`, form); setForm({ title: '', body: '' }); toast('Question posted'); load(); } catch (err) { toast(err.message, 'error'); }
  };
  const reply = async (id) => {
    try { await api.post(`/discussions/${id}/replies`, { body: replyTo[id] }); setReplyTo({ ...replyTo, [id]: '' }); load(); } catch (err) { toast(err.message, 'error'); }
  };

  if (!data) return <Loader />;
  return (
    <div className="pad stack gap-md">
      <form className="stack gap-sm" onSubmit={post}>
        <input className="input" required minLength={3} placeholder="Ask a question" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="textarea" required minLength={3} style={{ minHeight: 70 }} placeholder="Add details" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }}>Post question</button>
      </form>
      {data.discussions.map((d) => (
        <div key={d.id} className="card" style={{ padding: 14, boxShadow: 'none' }}>
          <div className="row gap-sm">
            <Avatar name={d.author.name} color={d.author.avatarColor} size={28} />
            <div className="grow"><b className="small">{d.author.name}</b> <span className="tiny muted">{ago(d.createdAt)}</span></div>
            {d.resolved && <span className="chip chip-success">Resolved</span>}
          </div>
          <b style={{ display: 'block', marginTop: 8 }}>{d.title}</b>
          <p className="small muted mt-sm">{d.body}</p>
          {d.replies.map((r) => (
            <div key={r.id} className="row gap-sm mt-sm" style={{ alignItems: 'flex-start', paddingLeft: 10, borderLeft: `3px solid ${r.isInstructor ? 'var(--accent)' : 'var(--border)'}` }}>
              <Avatar name={r.author.name} color={r.author.avatarColor} size={24} />
              <div className="small"><b>{r.author.name}</b> {r.isInstructor && <span className="chip chip-accent">Instructor</span>}<div className="muted">{r.body}</div></div>
            </div>
          ))}
          <div className="row gap-sm mt-sm">
            <input className="input" style={{ padding: '7px 10px', fontSize: 13 }} placeholder="Write a reply" value={replyTo[d.id] || ''} onChange={(e) => setReplyTo({ ...replyTo, [d.id]: e.target.value })} />
            <button className="icon-btn" disabled={!replyTo[d.id]} onClick={() => reply(d.id)} aria-label="Send reply"><Send size={16} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Player() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const { refresh } = useAuth();
  const toast = useToast();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [tab, setTab] = useState('outline');
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(null);
  const scrollRef = useRef();

  const loadCourse = () => api.get(`/learn/${slug}`).then(setCourse).catch(setError);
  useEffect(() => { loadCourse(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  useDocumentTitle(course?.course.title);

  const lessons = useMemo(() => course?.course.curriculum.flatMap((s) => s.lessons) || [], [course]);
  const currentId = Number(params.get('lesson')) || course?.lastLessonId || lessons.find((l) => !course?.completed.includes(l.id))?.id || lessons[0]?.id;

  useEffect(() => {
    if (!currentId) return;
    setLesson(null);
    api.get(`/learn/lessons/${currentId}`).then((d) => setLesson(d.lesson)).catch((e) => toast(e.message, 'error'));
    scrollRef.current?.scrollTo(0, 0);
  }, [currentId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorState error={error} />;
  if (!course) return <Loader label="Opening your course" />;

  const idx = lessons.findIndex((l) => l.id === currentId);
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  const go = (id) => { setParams({ lesson: String(id) }); setOutlineOpen(false); };
  const isDone = (id) => course.completed.includes(id);

  const afterProgress = (r) => {
    setCourse((c) => ({ ...c, completed: [...new Set([...c.completed, currentId])], progress: r.progress, certificate: r.certificate || c.certificate }));
    setLesson((l) => ({ ...l, completed: true }));
    if (r.xp) toast(`Lesson complete, +${r.xp} XP`);
    if (r.certificate) setCelebrate(r.certificate);
    refresh().catch(() => {});
  };

  const complete = async () => {
    try {
      const r = await api.post(`/learn/lessons/${currentId}/complete`);
      afterProgress(r);
      if (next && !r.certificate) go(next.id);
    } catch (e) { toast(e.message, 'error'); }
  };

  const LessonIcon = lesson ? TYPE_ICON[lesson.type] : null;

  return (
    <div className={`player ${outlineOpen ? 'outline-open' : ''}`}>
      <div className="player-main">
        <div className="player-top">
          <Link to={`/courses/${slug}`} className="icon-btn" aria-label="Back to course"><ArrowLeft size={19} /></Link>
          <img src="/mark.png" alt="" style={{ width: 28, height: 28 }} />
          <b className="grow" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.course.title}</b>
          <div className="row gap-sm small hide-sm">
            <Progress value={course.progress.percent} size="sm" />
            <span>{course.progress.percent}%</span>
          </div>
          {course.certificate && <Link to={`/certificates/${course.certificate}`} className="btn btn-accent btn-sm"><Award size={15} />Certificate</Link>}
          <button className="icon-btn show-lt-1020" onClick={() => setOutlineOpen((o) => !o)} aria-label="Toggle outline"><PanelRight size={19} /></button>
        </div>
        <div className="player-scroll" ref={scrollRef}>
          <div className="player-content">
            {!lesson ? <Loader /> : (
              <div className="fade-in" key={lesson.id}>
                <div className="row gap-sm small muted" style={{ marginBottom: 10 }}>
                  <span className="chip cap"><LessonIcon size={13} />{lesson.type}</span>
                  <span className="row gap-xs"><Clock size={14} />{lesson.durationMin} min</span>
                  <span>Lesson {idx + 1} of {lessons.length}</span>
                  {lesson.completed && <span className="chip chip-success"><Check size={13} />Completed</span>}
                </div>
                <h1 style={{ marginBottom: 24, fontSize: 30 }}>{lesson.title}</h1>
                {lesson.type === 'video' && <><VideoPlayer url={lesson.videoUrl} hue={course.course.coverHue} /><Markdown source={lesson.content} /></>}
                {lesson.type === 'article' && <Markdown source={lesson.content} />}
                {lesson.type === 'quiz' && <><p className="muted" style={{ marginBottom: 20 }}>{lesson.content}</p><Quiz key={lesson.id} lesson={lesson} onPassed={afterProgress} /></>}
                {lesson.type === 'assignment' && <Assignment lesson={lesson} onSubmitted={(r) => { afterProgress(r); api.get(`/learn/lessons/${currentId}`).then((d) => setLesson(d.lesson)); }} />}

                <div className="lesson-nav">
                  <button className="btn btn-ghost" disabled={!prev} onClick={() => go(prev.id)}><ChevronLeft size={17} />Previous</button>
                  {['video', 'article'].includes(lesson.type) && !lesson.completed ? (
                    <button className="btn btn-primary" onClick={complete}><CheckCircle2 size={17} />Mark complete{next ? ' and continue' : ''}</button>
                  ) : (
                    <button className="btn btn-primary" disabled={!next} onClick={() => go(next.id)}>Next lesson<ChevronRight size={17} /></button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="player-side">
        <Tabs value={tab} onChange={setTab} tabs={[
          { value: 'outline', label: 'Outline' },
          { value: 'notes', label: <span className="row gap-xs"><StickyNote size={14} />Notes</span> },
          { value: 'qa', label: <span className="row gap-xs"><MessageSquare size={14} />Q and A</span> },
          { value: 'news', label: <span className="row gap-xs"><Megaphone size={14} />News</span> },
        ]} />
        <div className="side-scroll">
          {tab === 'outline' && (
            <>
              <div className="pad stack gap-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="row between small"><b>Course progress</b><span className="muted">{course.progress.done} of {course.progress.total}</span></div>
                <Progress value={course.progress.percent} />
              </div>
              {course.course.curriculum.map((s, si) => (
                <div key={s.id}>
                  <div className="outline-section-title">Section {si + 1}: {s.title}</div>
                  {s.lessons.map((l) => {
                    const I = TYPE_ICON[l.type];
                    return (
                      <button key={l.id} className={`outline-item ${l.id === currentId ? 'active' : ''}`} onClick={() => go(l.id)}>
                        <span className={`outline-check ${isDone(l.id) ? 'done' : ''}`}>{isDone(l.id) && <Check size={12} strokeWidth={3} />}</span>
                        <span className="stack gap-xs grow">
                          <span>{l.title}</span>
                          <span className="tiny muted row gap-xs"><I size={12} />{l.type}, {l.durationMin} min</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </>
          )}
          {tab === 'notes' && lesson && <Notes lessonId={lesson.id} initial={lesson.note} />}
          {tab === 'qa' && <Discussions courseId={course.course.id} />}
          {tab === 'news' && (
            <div className="pad stack gap-md">
              {course.announcements.length === 0 && <p className="muted small">No announcements yet.</p>}
              {course.announcements.map((a) => (
                <div key={a.id} className="card" style={{ padding: 14, boxShadow: 'none' }}>
                  <b>{a.title}</b>
                  <p className="small muted mt-sm">{a.body}</p>
                  <span className="tiny muted">{a.author}, {ago(a.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {celebrate && (
        <Modal title="Course completed" onClose={() => setCelebrate(null)} width={480}>
          <div className="celebrate">
            <div className="celebrate-icon"><Award size={44} /></div>
            <h2>Congratulations!</h2>
            <p className="muted mt-sm">You completed {course.course.title} and earned a verifiable certificate plus 100 bonus XP.</p>
            <div style={{ maxWidth: 260, margin: '20px auto' }}><CourseCover hue={course.course.coverHue} icon={course.course.coverIcon} /></div>
            <Link to={`/certificates/${celebrate}`} className="btn btn-primary btn-lg"><Award size={18} />View certificate</Link>
          </div>
        </Modal>
      )}
    </div>
  );
}
