import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Award, BookOpen, DollarSign, GraduationCap, Megaphone, Target, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, useDocumentTitle } from '../../lib/hooks.js';
import { ago, compact, money, number } from '../../lib/format.js';
import { Avatar, CourseCover, ErrorState, Loader, Modal, PageHeader, StatCard, Stars, Tabs, useToast } from '../../components/ui.jsx';
import { AreaChart, Donut, HBarChart } from '../../components/Charts.jsx';

function BroadcastModal({ onClose }) {
  const toast = useToast();
  const [f, setF] = useState({ title: '', body: '' });
  const send = async (e) => {
    e.preventDefault();
    try { const r = await api.post('/admin/announcements', f); toast(`Announcement delivered to ${r.notified} users`); onClose(); } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <Modal title="Broadcast a platform announcement" onClose={onClose}>
      <form className="stack gap-md" onSubmit={send}>
        <div className="field"><label>Title</label><input className="input" required minLength={3} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div className="field"><label>Message</label><textarea className="textarea" required minLength={3} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
        <div className="row gap-sm" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary"><Megaphone size={16} />Send to everyone</button></div>
      </form>
    </Modal>
  );
}

export default function AdminDashboard() {
  useDocumentTitle('Admin overview');
  const { data, loading, error } = useApi('/admin/overview');
  const [trend, setTrend] = useState('enrollments');
  const [broadcast, setBroadcast] = useState(false);
  if (loading && !data) return <Loader />;
  if (error) return <ErrorState error={error} />;
  const { stats, trends, byCategory, topCourses, recentUsers } = data;
  const series = trends[trend].map((d) => ({ date: d.date, value: d.count }));
  const total = series.reduce((s, d) => s + d.value, 0);

  return (
    <div className="stack gap-lg fade-in">
      <PageHeader eyebrow="Administration" title="Platform overview" subtitle="Real time health of your entire academy."
        actions={<><Link to="/admin/users" className="btn btn-ghost"><Users size={16} />Manage users</Link><button className="btn btn-primary" onClick={() => setBroadcast(true)}><Megaphone size={16} />Broadcast</button></>} />

      <div className="stats-grid six">
        <StatCard icon={DollarSign} label="Gross revenue" value={money(stats.revenue)} tone="green" hint={`${number(stats.enrollments)} enrollments`} />
        <StatCard icon={Users} label="Total users" value={number(stats.users)} tone="navy" hint={`${stats.students} learners, ${stats.instructors} instructors`} />
        <StatCard icon={Activity} label="Active learners, 7 days" value={number(stats.activeLearners7d)} tone="cyan" />
        <StatCard icon={BookOpen} label="Published courses" value={`${stats.published} / ${stats.courses}`} tone="violet" />
        <StatCard icon={Target} label="Completion rate" value={`${stats.completionRate}%`} tone="orange" />
        <StatCard icon={Award} label="Certificates issued" value={number(stats.certificates)} tone="green" hint={`Avg quiz score ${stats.avgQuizScore}%`} />
      </div>

      <div className="grid-main">
        <div className="card card-pad">
          <div className="card-head">
            <div><h3>Growth</h3><span className="small muted">Last 30 days, {total} total</span></div>
          </div>
          <Tabs value={trend} onChange={setTrend} tabs={[{ value: 'enrollments', label: 'Enrollments' }, { value: 'signups', label: 'Signups' }, { value: 'activeUsers', label: 'Daily active' }]} />
          <AreaChart id="admin" data={series} label={trend === 'activeUsers' ? 'active users' : trend} color={trend === 'signups' ? '#7c3aed' : trend === 'activeUsers' ? '#00b4c5' : 'var(--brand)'} />
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>User roles</h3></div>
          <Donut center={<div><div style={{ fontSize: 26 }}>{stats.users}</div><div className="tiny muted">users</div></div>} data={[
            { label: 'Learners', value: stats.students, color: '#020181' },
            { label: 'Instructors', value: stats.instructors, color: '#00b4c5' },
            { label: 'Admins', value: stats.users - stats.students - stats.instructors, color: '#7c3aed' },
          ]} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card card-pad">
          <div className="card-head"><h3>Enrollments by category</h3></div>
          <HBarChart data={byCategory.map((c) => ({ label: c.name, value: c.enrollments }))} />
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>Revenue by category</h3></div>
          <HBarChart data={byCategory.map((c) => ({ label: c.name, value: c.revenue }))} format={(v) => `$${compact(v)}`} />
        </div>
      </div>

      <div className="grid-main">
        <div className="card">
          <div className="card-head card-pad" style={{ marginBottom: 0, paddingBottom: 14 }}><h3>Top courses</h3><Link to="/admin/courses" className="link-btn">All courses</Link></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Course</th><th>Learners</th><th>Rating</th><th>Revenue</th></tr></thead>
              <tbody>
                {topCourses.map((c) => (
                  <tr key={c.id}>
                    <td><div className="row gap-sm"><CourseCover hue={c.coverHue} icon={c.coverIcon} size="sm" /><div><b>{c.title}</b><div className="tiny muted">{c.instructor.name}</div></div></div></td>
                    <td>{c.studentCount}</td>
                    <td><Stars value={c.rating} size={12} /></td>
                    <td><b>{money(c.price * c.studentCount)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>Newest members</h3><GraduationCap size={18} color="var(--muted)" /></div>
          {recentUsers.map((u) => (
            <div key={u.id} className="activity-item">
              <Avatar name={u.name} color={u.avatarColor} size={34} />
              <div className="grow"><b className="small">{u.name}</b><div className="tiny muted">{u.email}</div></div>
              <div className="stack" style={{ alignItems: 'flex-end' }}><span className="chip cap">{u.role}</span><span className="tiny muted">{ago(u.createdAt)}</span></div>
            </div>
          ))}
        </div>
      </div>
      {broadcast && <BroadcastModal onClose={() => setBroadcast(false)} />}
    </div>
  );
}
