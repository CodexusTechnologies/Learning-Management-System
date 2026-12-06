import { useState } from 'react';
import { Ban, CheckCircle2, Search } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import { useApi, useDocumentTitle } from '../../lib/hooks.js';
import { date, number } from '../../lib/format.js';
import { Avatar, Loader, PageHeader, Tabs, useToast } from '../../components/ui.jsx';

export default function AdminUsers() {
  useDocumentTitle('Users');
  const { user: me } = useAuth();
  const toast = useToast();
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, reload } = useApi(`/admin/users?role=${role}&search=${encodeURIComponent(q)}`);

  const update = async (u, patch) => {
    try { await api.patch(`/admin/users/${u.id}`, patch); toast(`${u.name} updated`); reload(); } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <div className="fade-in">
      <PageHeader eyebrow="Administration" title="Users" subtitle="Manage roles and access for everyone on the platform." />
      <div className="row between wrap gap-md">
        <Tabs value={role} onChange={setRole} tabs={[{ value: '', label: 'Everyone' }, { value: 'student', label: 'Learners' }, { value: 'instructor', label: 'Instructors' }, { value: 'admin', label: 'Admins' }]} />
        <form className="search" style={{ maxWidth: 340, marginBottom: 22 }} onSubmit={(e) => { e.preventDefault(); setQ(search); }}>
          <Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" aria-label="Search users" />
        </form>
      </div>
      {loading && !data ? <Loader /> : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Enrollments</th><th>Courses taught</th><th>XP</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td><div className="row gap-sm"><Avatar name={u.name} color={u.avatarColor} size={34} /><div><b>{u.name}</b><div className="tiny muted">{u.email}</div></div></div></td>
                  <td>
                    <select className="select" style={{ padding: '6px 10px', width: 'auto' }} value={u.role} disabled={u.id === me.id} onChange={(e) => update(u, { role: e.target.value })} aria-label="Role">
                      <option value="student">Learner</option><option value="instructor">Instructor</option><option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>{u.status === 'active' ? <span className="chip chip-success">Active</span> : <span className="chip chip-danger">Suspended</span>}</td>
                  <td>{u.enrollments}</td>
                  <td>{u.courses}</td>
                  <td>{number(u.xp)}</td>
                  <td>{date(u.createdAt)}</td>
                  <td>{u.id !== me.id && (u.status === 'active'
                    ? <button className="btn btn-danger btn-sm" onClick={() => update(u, { status: 'suspended' })}><Ban size={14} />Suspend</button>
                    : <button className="btn btn-soft btn-sm" onClick={() => update(u, { status: 'active' })}><CheckCircle2 size={14} />Restore</button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
