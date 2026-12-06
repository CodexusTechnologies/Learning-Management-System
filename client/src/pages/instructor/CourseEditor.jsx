import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowDown, ArrowLeft, ArrowUp, Eye, FileText, ListChecks, Megaphone, PenLine, PlayCircle, Plus, Rocket, Save, Trash2, Undo2, Pencil,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, useDocumentTitle } from '../../lib/hooks.js';
import { date, duration } from '../../lib/format.js';
import { Avatar, CourseCover, ErrorState, Loader, Modal, PageHeader, Progress, Tabs, useToast } from '../../components/ui.jsx';
import { COVER_ICONS } from '../../components/Icon.jsx';
import Icon from '../../components/Icon.jsx';

const TYPES = {
  video: { icon: PlayCircle, tone: 'tone-violet', label: 'Video' },
  article: { icon: FileText, tone: 'tone-navy', label: 'Article' },
  quiz: { icon: ListChecks, tone: 'tone-orange', label: 'Quiz' },
  assignment: { icon: PenLine, tone: 'tone-green', label: 'Assignment' },
};

function DetailsForm({ course, onSaved }) {
  const toast = useToast();
  const { data: cats } = useApi('/categories');
  const [f, setF] = useState(() => ({
    title: course.title, subtitle: course.subtitle, description: course.description, categoryId: course.categoryId || '',
    level: course.level, language: course.language, price: course.price, coverHue: course.coverHue, coverIcon: course.coverIcon,
    outcomes: course.outcomes.join('\n'), requirements: course.requirements.join('\n'),
  }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/instructor/courses/${course.id}`, {
        ...f, categoryId: f.categoryId ? Number(f.categoryId) : null, price: Number(f.price), coverHue: Number(f.coverHue),
        outcomes: f.outcomes.split('\n').map((s) => s.trim()).filter(Boolean), requirements: f.requirements.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      toast('Course details saved');
      onSaved();
    } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <form className="grid-main" onSubmit={save}>
      <div className="card card-pad stack gap-md">
        <div className="field"><label>Title</label><input className="input" value={f.title} onChange={set('title')} required /></div>
        <div className="field"><label>Subtitle</label><input className="input" value={f.subtitle} onChange={set('subtitle')} /></div>
        <div className="field"><label>Description</label><textarea className="textarea" style={{ minHeight: 160 }} value={f.description} onChange={set('description')} /><span className="hint">Markdown is supported.</span></div>
        <div className="form-grid">
          <div className="field"><label>Category</label><select className="select" value={f.categoryId} onChange={set('categoryId')}><option value="">Uncategorized</option>{cats?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className="field"><label>Level</label><select className="select" value={f.level} onChange={set('level')}>{['Beginner', 'Intermediate', 'Advanced', 'All Levels'].map((l) => <option key={l}>{l}</option>)}</select></div>
          <div className="field"><label>Language</label><input className="input" value={f.language} onChange={set('language')} /></div>
          <div className="field"><label>Price in USD</label><input className="input" type="number" min="0" step="0.01" value={f.price} onChange={set('price')} /></div>
          <div className="field"><label>What learners will achieve</label><textarea className="textarea" value={f.outcomes} onChange={set('outcomes')} /><span className="hint">One outcome per line</span></div>
          <div className="field"><label>Requirements</label><textarea className="textarea" value={f.requirements} onChange={set('requirements')} /><span className="hint">One requirement per line</span></div>
        </div>
        <div><button className="btn btn-primary"><Save size={16} />Save details</button></div>
      </div>
      <div className="card card-pad stack gap-md">
        <h3>Course cover</h3>
        <CourseCover hue={Number(f.coverHue)} icon={f.coverIcon} title={cats?.categories.find((c) => c.id === Number(f.categoryId))?.name} />
        <div className="field"><label>Color</label><input type="range" min="0" max="360" className="hue-slider" value={f.coverHue} onChange={set('coverHue')} /></div>
        <div className="field">
          <label>Icon</label>
          <div className="cover-picker">{COVER_ICONS.map((name) => <button type="button" key={name} className={f.coverIcon === name ? 'active' : ''} onClick={() => setF({ ...f, coverIcon: name })} aria-label={name}><Icon name={name} size={18} /></button>)}</div>
        </div>
      </div>
    </form>
  );
}

const emptyQuestion = () => ({ question: '', options: ['', '', '', ''], answerIndex: 0, explanation: '' });

function LessonModal({ sectionId, lesson, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(() => lesson ? { ...lesson, questions: lesson.questions?.length ? lesson.questions : [emptyQuestion()] } : {
    title: '', type: 'article', content: '', videoUrl: '', durationMin: 10, isPreview: false, passMark: 70, questions: [emptyQuestion()],
  });
  const setQ = (qi, patch) => setF({ ...f, questions: f.questions.map((q, i) => (i === qi ? { ...q, ...patch } : q)) });

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      title: f.title, type: f.type, content: f.content, videoUrl: f.videoUrl, durationMin: Number(f.durationMin), isPreview: f.isPreview, passMark: Number(f.passMark),
      ...(f.type === 'quiz' ? { questions: f.questions.map((q) => ({ ...q, options: q.options.filter((o) => o.trim()) })) } : {}),
    };
    try {
      if (lesson) await api.put(`/instructor/lessons/${lesson.id}`, payload);
      else await api.post(`/instructor/sections/${sectionId}/lessons`, payload);
      toast(lesson ? 'Lesson updated' : 'Lesson added');
      onSaved();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <Modal title={lesson ? 'Edit lesson' : 'Add a lesson'} onClose={onClose} width={760}>
      <form className="stack gap-md" onSubmit={save}>
        <div className="row gap-sm wrap">
          {Object.entries(TYPES).map(([key, t]) => (
            <button type="button" key={key} className={`pill ${f.type === key ? 'active' : ''}`} onClick={() => setF({ ...f, type: key })}><t.icon size={15} />{t.label}</button>
          ))}
        </div>
        <div className="form-grid">
          <div className="field full"><label>Lesson title</label><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="field"><label>Duration in minutes</label><input className="input" type="number" min="1" value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: e.target.value })} /></div>
          {f.type === 'quiz' ? (
            <div className="field"><label>Pass mark in percent</label><input className="input" type="number" min="0" max="100" value={f.passMark} onChange={(e) => setF({ ...f, passMark: e.target.value })} /></div>
          ) : (
            <div className="field" style={{ justifyContent: 'flex-end' }}><label className="checkbox"><input type="checkbox" checked={f.isPreview} onChange={(e) => setF({ ...f, isPreview: e.target.checked })} />Free preview lesson</label></div>
          )}
          {f.type === 'video' && <div className="field full"><label>Video URL</label><input className="input" value={f.videoUrl} onChange={(e) => setF({ ...f, videoUrl: e.target.value })} placeholder="YouTube, Vimeo or a direct MP4 link" /></div>}
          <div className="field full">
            <label>{f.type === 'assignment' ? 'Assignment brief' : f.type === 'quiz' ? 'Instructions' : f.type === 'video' ? 'Notes below the video' : 'Lesson content'}</label>
            <textarea className="textarea" style={{ minHeight: f.type === 'article' ? 240 : 110, fontFamily: 'ui-monospace, monospace', fontSize: 13.5 }} value={f.content} onChange={(e) => setF({ ...f, content: e.target.value })} />
            <span className="hint">Markdown supported: headings, lists, tables, code blocks and links.</span>
          </div>
        </div>
        {f.type === 'quiz' && (
          <div className="stack gap-sm">
            <div className="row between"><b>Questions</b><button type="button" className="btn btn-soft btn-sm" onClick={() => setF({ ...f, questions: [...f.questions, emptyQuestion()] })}><Plus size={14} />Add question</button></div>
            {f.questions.map((q, qi) => (
              <div key={qi} className="question-card">
                <div className="row gap-sm">
                  <b className="small">Q{qi + 1}</b>
                  <input className="input" required placeholder="Question" value={q.question} onChange={(e) => setQ(qi, { question: e.target.value })} />
                  {f.questions.length > 1 && <button type="button" className="icon-btn" onClick={() => setF({ ...f, questions: f.questions.filter((_, i) => i !== qi) })} aria-label="Remove question"><Trash2 size={16} /></button>}
                </div>
                {q.options.map((o, oi) => (
                  <div key={oi} className="option-row">
                    <input type="radio" name={`q${qi}`} checked={q.answerIndex === oi} onChange={() => setQ(qi, { answerIndex: oi })} title="Mark as correct answer" />
                    <input className="input" placeholder={`Option ${String.fromCharCode(65 + oi)}${oi < 2 ? '' : ' (optional)'}`} required={oi < 2} value={o} onChange={(e) => setQ(qi, { options: q.options.map((x, i) => (i === oi ? e.target.value : x)) })} />
                  </div>
                ))}
                <input className="input" placeholder="Explanation shown after answering (optional)" value={q.explanation} onChange={(e) => setQ(qi, { explanation: e.target.value })} />
              </div>
            ))}
            <span className="hint">Select the radio button next to the correct answer.</span>
          </div>
        )}
        <div className="row gap-sm" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary"><Save size={16} />Save lesson</button></div>
      </form>
    </Modal>
  );
}

function CurriculumBuilder({ course, reload }) {
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const [newSection, setNewSection] = useState('');
  const act = async (fn, msg) => { try { await fn(); if (msg) toast(msg); reload(); } catch (e) { toast(e.message, 'error'); } };

  return (
    <div className="stack gap-md">
      {course.curriculum.map((s, si) => (
        <div key={s.id} className="builder-section">
          <div className="builder-head">
            <b className="grow">Section {si + 1}: {s.title}</b>
            <span className="small muted hide-sm">{s.lessons.length} lessons, {duration(s.lessons.reduce((a, l) => a + l.durationMin, 0))}</span>
            <button className="icon-btn" onClick={() => act(() => api.post(`/instructor/sections/${s.id}/move`, { direction: 'up' }))} aria-label="Move section up"><ArrowUp size={16} /></button>
            <button className="icon-btn" onClick={() => act(() => api.post(`/instructor/sections/${s.id}/move`, { direction: 'down' }))} aria-label="Move section down"><ArrowDown size={16} /></button>
            <button className="icon-btn" onClick={() => { const t = window.prompt('Rename section', s.title); if (t) act(() => api.put(`/instructor/sections/${s.id}`, { title: t }), 'Section renamed'); }} aria-label="Rename section"><Pencil size={16} /></button>
            <button className="icon-btn" onClick={() => window.confirm('Delete this section and all its lessons?') && act(() => api.del(`/instructor/sections/${s.id}`), 'Section deleted')} aria-label="Delete section"><Trash2 size={16} /></button>
          </div>
          {s.lessons.map((l) => {
            const t = TYPES[l.type];
            return (
              <div key={l.id} className="builder-lesson">
                <div className={`type-badge ${t.tone}`}><t.icon size={17} /></div>
                <div className="grow"><b className="small">{l.title}</b><div className="tiny muted">{t.label}, {l.durationMin} min{l.type === 'quiz' ? `, ${l.questions.length} questions` : ''}{l.isPreview ? ', free preview' : ''}</div></div>
                <button className="icon-btn" onClick={() => act(() => api.post(`/instructor/lessons/${l.id}/move`, { direction: 'up' }))} aria-label="Move up"><ArrowUp size={15} /></button>
                <button className="icon-btn" onClick={() => act(() => api.post(`/instructor/lessons/${l.id}/move`, { direction: 'down' }))} aria-label="Move down"><ArrowDown size={15} /></button>
                <button className="btn btn-soft btn-sm" onClick={() => setModal({ sectionId: s.id, lesson: l })}><Pencil size={14} />Edit</button>
                <button className="icon-btn" onClick={() => window.confirm('Delete this lesson?') && act(() => api.del(`/instructor/lessons/${l.id}`), 'Lesson deleted')} aria-label="Delete lesson"><Trash2 size={15} /></button>
              </div>
            );
          })}
          <div className="builder-lesson"><button className="btn btn-ghost btn-sm" onClick={() => setModal({ sectionId: s.id })}><Plus size={14} />Add lesson</button></div>
        </div>
      ))}
      <form className="card card-pad row gap-sm" onSubmit={(e) => { e.preventDefault(); act(() => api.post(`/instructor/courses/${course.id}/sections`, { title: newSection }), 'Section added'); setNewSection(''); }}>
        <input className="input" required placeholder="New section title" value={newSection} onChange={(e) => setNewSection(e.target.value)} />
        <button className="btn btn-primary"><Plus size={16} />Add section</button>
      </form>
      {modal && <LessonModal {...modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} />}
    </div>
  );
}

function Students({ courseId }) {
  const { data, loading } = useApi(`/instructor/courses/${courseId}/students`);
  if (loading && !data) return <Loader />;
  return (
    <div className="card table-wrap">
      <table className="table">
        <thead><tr><th>Learner</th><th>Enrolled</th><th>Progress</th><th>Quiz average</th><th>Status</th></tr></thead>
        <tbody>
          {data.students.length === 0 && <tr><td colSpan={5} className="muted">No learners yet.</td></tr>}
          {data.students.map((s) => (
            <tr key={s.id}>
              <td><div className="row gap-sm"><Avatar name={s.name} color={s.avatarColor} size={32} /><div><b>{s.name}</b><div className="tiny muted">{s.email}</div></div></div></td>
              <td>{date(s.enrolledAt)}</td>
              <td style={{ minWidth: 180 }}><div className="row gap-sm"><Progress value={s.progress.percent} size="sm" /><span className="small">{s.progress.percent}%</span></div></td>
              <td>{s.quizAverage != null ? `${s.quizAverage}%` : <span className="muted">None yet</span>}</td>
              <td>{s.completedAt ? <span className="chip chip-success">Completed</span> : s.progress.done ? <span className="chip chip-brand">Learning</span> : <span className="chip">Not started</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Announce({ courseId }) {
  const toast = useToast();
  const [f, setF] = useState({ title: '', body: '' });
  const send = async (e) => {
    e.preventDefault();
    try { const r = await api.post(`/instructor/courses/${courseId}/announcements`, f); toast(`Announcement sent to ${r.notified} learners`); setF({ title: '', body: '' }); } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <form className="card card-pad stack gap-md" style={{ maxWidth: 720 }} onSubmit={send}>
      <h3>Send an announcement</h3>
      <p className="muted small">Every enrolled learner receives a notification and sees it in the course player.</p>
      <div className="field"><label>Title</label><input className="input" required minLength={3} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
      <div className="field"><label>Message</label><textarea className="textarea" required minLength={3} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
      <div><button className="btn btn-primary"><Megaphone size={16} />Send to learners</button></div>
    </form>
  );
}

export default function CourseEditor() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const tab = params.get('tab') || 'curriculum';
  const { data, loading, error, reload } = useApi(`/instructor/courses/${id}`);
  useDocumentTitle(data ? `Edit ${data.course.title}` : 'Course editor');
  if (loading && !data) return <Loader />;
  if (error) return <ErrorState error={error} />;
  const c = data.course;

  const setStatus = async (status) => {
    try { await api.post(`/instructor/courses/${c.id}/status`, { status }); toast(status === 'published' ? 'Course is live in the catalog' : 'Course moved to drafts'); reload(); } catch (e) { toast(e.message, 'error'); }
  };
  const remove = async () => {
    if (!window.confirm('Delete this course permanently? This cannot be undone.')) return;
    await api.del(`/instructor/courses/${c.id}`);
    toast('Course deleted');
    navigate('/instructor');
  };

  return (
    <div className="fade-in">
      <Link to="/instructor" className="link-btn row gap-xs" style={{ marginBottom: 14 }}><ArrowLeft size={15} />Back to studio</Link>
      <PageHeader title={c.title} subtitle={<span className="row gap-sm"><span className={`chip cap ${c.status === 'published' ? 'chip-success' : 'chip-warning'}`}>{c.status}</span>{c.lessonCount} lessons, {duration(c.durationMin)}, {c.studentCount} learners</span>}
        actions={<>
          <Link to={`/courses/${c.slug}`} className="btn btn-ghost"><Eye size={16} />Preview</Link>
          {c.status === 'published' ? <button className="btn btn-ghost" onClick={() => setStatus('draft')}><Undo2 size={16} />Unpublish</button> : <button className="btn btn-success" onClick={() => setStatus('published')}><Rocket size={16} />Publish course</button>}
          <button className="btn btn-danger" onClick={remove}><Trash2 size={16} /></button>
        </>} />
      <Tabs value={tab} onChange={(t) => setParams({ tab: t })} tabs={[
        { value: 'curriculum', label: 'Curriculum', count: c.lessonCount },
        { value: 'details', label: 'Details and pricing' },
        { value: 'students', label: 'Learners', count: c.studentCount },
        { value: 'announce', label: 'Announcements' },
      ]} />
      {tab === 'curriculum' && <CurriculumBuilder course={c} reload={reload} />}
      {tab === 'details' && <DetailsForm course={c} onSaved={reload} />}
      {tab === 'students' && <Students courseId={c.id} />}
      {tab === 'announce' && <Announce courseId={c.id} />}
    </div>
  );
}
