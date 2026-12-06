import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ClipboardCheck, DollarSign, Eye, MessageSquare, Pencil, Plus, Star, TrendingUp, Users } from 'lucide-react';
import { useApi, useDocumentTitle } from '../../lib/hooks.js';
import { api } from '../../lib/api.js';
import { ago, compact, money } from '../../lib/format.js';
import { Avatar, CourseCover, Empty, ErrorState, Loader, Modal, PageHeader, Stars, StatCard, useToast } from '../../components/ui.jsx';
import { AreaChart, Donut } from '../../components/Charts.jsx';

export function NewCourseModal({ onClose }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { data: cats } = useApi('/categories');
  const [form, setForm] = useState({ title: '', subtitle: '', categoryId: '', level: 'Beginner', price: 0 });
  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post('/instructor/courses', { ...form, categoryId: form.categoryId ? Number(form.categoryId) : null, price: Number(form.price) });
      toast('Course created. Now add your lessons.');
      navigate(`/instructor/courses/${r.id}?tab=curriculum`);
    } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <Modal title="Create a new course" onClose={onClose}>
      <form className="stack gap-md" onSubmit={submit}>
        <div className="field"><label>Course title</label><input className="input" required minLength={3} autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="For example: Modern JavaScript from Scratch" /></div>
        <div className="field"><label>Subtitle</label><input className="input" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="One sentence that sells the course" /></div>
        <div className="form-grid">
          <div className="field"><label>Category</label><select className="select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}><option value="">Choose a category</option>{cats?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className="field"><label>Level</label><select className="select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>{['Beginner', 'Intermediate', 'Advanced', 'All Levels'].map((l) => <option key={l}>{l}</option>)}</select></div>
          <div className="field"><label>Price in USD</label><input className="input" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /><span className="hint">Use 0 for a free course</span></div>
        </div>
        <div className="row gap-sm" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary">Create course</button></div>
      </form>
    </Modal>
  );
}

const STATUS_CHIP = { published: 'chip-success', draft: 'chip-warning', archived: 'chip' };

export default function InstructorDashboard() {
  useDocumentTitle('Instructor Studio');
  const { data, loading, error } = useApi('/instructor/overview');
  const [creating, setCreating] = useState(false);
  if (loading && !data) return <Loader />;
  if (error) return <ErrorState error={error} />;
  const { stats, enrollmentTrend, courses, recentReviews } = data;

  return (
    <div className="stack gap-lg fade-in">
      <PageHeader eyebrow="Instructor Studio" title="Teaching overview" subtitle="Track performance, manage courses and support your learners."
        actions={<><Link to="/instructor/grading" className="btn btn-ghost"><ClipboardCheck size={17} />Grading inbox{stats.pendingSubmissions ? ` (${stats.pendingSubmissions})` : ''}</Link><button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={17} />New course</button></>} />

      <div className="stats-grid">
        <StatCard icon={DollarSign} label="Total revenue" value={money(stats.revenue)} tone="green" hint="Lifetime course sales" />
        <StatCard icon={Users} label="Unique learners" value={compact(stats.students)} tone="navy" hint={`${stats.enrollments} enrollments`} />
        <StatCard icon={Star} label="Average rating" value={Number(stats.rating).toFixed(2)} tone="orange" />
        <StatCard icon={TrendingUp} label="Completion rate" value={`${stats.completionRate}%`} tone="violet" hint={`${stats.completions} completions`} />
      </div>

      <div className="grid-main">
        <div className="card card-pad">
          <div className="card-head"><div><h3>Enrollments</h3><span className="small muted">Last 30 days</span></div><span className="chip chip-brand">{enrollmentTrend.reduce((s, d) => s + d.count, 0)} new</span></div>
          <AreaChart id="ins" data={enrollmentTrend.map((d) => ({ date: d.date, value: d.count }))} label="enrollments" />
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>Course status</h3></div>
          <Donut center={<div><div style={{ fontSize: 26 }}>{stats.courses}</div><div className="tiny muted">courses</div></div>} data={[
            { label: 'Published', value: stats.published, color: '#12a150' },
            { label: 'Drafts', value: courses.filter((c) => c.status === 'draft').length, color: '#d97706' },
            { label: 'Archived', value: courses.filter((c) => c.status === 'archived').length, color: '#9aa1c4' },
          ]} />
          <div className="row gap-md mt-lg small">
            <span className="row gap-xs"><ClipboardCheck size={16} color="var(--brand)" />{stats.pendingSubmissions} to grade</span>
            <span className="row gap-xs"><MessageSquare size={16} color="var(--brand)" />{stats.openQuestions} open questions</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head card-pad" style={{ marginBottom: 0, paddingBottom: 14 }}><h3>Your courses</h3><span className="small muted">{courses.length} total</span></div>
        {courses.length === 0 ? <Empty title="Create your first course" action={<button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} />New course</button>}>Share your expertise with learners around the world.</Empty> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Course</th><th>Status</th><th>Learners</th><th>Rating</th><th>Lessons</th><th>Price</th><th /></tr></thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td><div className="row gap-sm"><CourseCover hue={c.coverHue} icon={c.coverIcon} size="sm" /><div><b>{c.title}</b><div className="tiny muted">{c.category?.name || 'Uncategorized'}, updated {ago(c.updatedAt)}</div></div></div></td>
                    <td><span className={`chip cap ${STATUS_CHIP[c.status]}`}>{c.status}</span></td>
                    <td>{c.studentCount}</td>
                    <td>{c.reviewCount ? <Stars value={c.rating} size={12} /> : <span className="muted small">No ratings</span>}</td>
                    <td>{c.lessonCount}</td>
                    <td>{money(c.price)}</td>
                    <td><div className="row gap-xs" style={{ justifyContent: 'flex-end' }}>
                      <Link className="icon-btn" to={`/courses/${c.slug}`} aria-label="Preview"><Eye size={17} /></Link>
                      <Link className="btn btn-soft btn-sm" to={`/instructor/courses/${c.id}`}><Pencil size={14} />Manage</Link>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card card-pad">
        <div className="card-head"><h3>Latest reviews</h3><BookOpen size={18} color="var(--muted)" /></div>
        <div className="grid-2">
          {recentReviews.map((r, i) => (
            <div key={i} className="row gap-md" style={{ alignItems: 'flex-start' }}>
              <Avatar name={r.user.name} color={r.user.avatarColor} size={38} />
              <div className="stack gap-xs">
                <div className="row gap-sm"><b className="small">{r.user.name}</b><Stars value={r.rating} showValue={false} size={12} /></div>
                <p className="small">{r.comment}</p>
                <span className="tiny muted">{r.course}, {ago(r.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {creating && <NewCourseModal onClose={() => setCreating(false)} />}
    </div>
  );
}
