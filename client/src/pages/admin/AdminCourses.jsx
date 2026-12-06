import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, useDocumentTitle } from '../../lib/hooks.js';
import { ago, money } from '../../lib/format.js';
import { CourseCover, Loader, PageHeader, Stars, useToast } from '../../components/ui.jsx';
import Icon from '../../components/Icon.jsx';

export default function AdminCourses() {
  useDocumentTitle('Course catalog');
  const toast = useToast();
  const { data, loading, reload } = useApi('/admin/courses');
  const { data: cats, reload: reloadCats } = useApi('/categories');
  const [newCat, setNewCat] = useState('');

  const feature = async (c) => { await api.post(`/admin/courses/${c.id}/feature`); toast(c.featured ? 'Removed from featured' : 'Course featured on the homepage'); reload(); };
  const addCat = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/categories', { name: newCat }); setNewCat(''); toast('Category added'); reloadCats(); } catch (err) { toast(err.message, 'error'); }
  };
  const delCat = async (c) => { if (window.confirm(`Delete category ${c.name}?`)) { await api.del(`/admin/categories/${c.id}`); reloadCats(); } };

  return (
    <div className="stack gap-lg fade-in">
      <PageHeader eyebrow="Administration" title="Course catalog" subtitle="Oversee every course, feature the best and organize categories." />
      {loading && !data ? <Loader /> : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Course</th><th>Instructor</th><th>Status</th><th>Learners</th><th>Rating</th><th>Price</th><th>Featured</th><th /></tr></thead>
            <tbody>
              {data.courses.map((c) => (
                <tr key={c.id}>
                  <td><div className="row gap-sm"><CourseCover hue={c.coverHue} icon={c.coverIcon} size="sm" /><div><b>{c.title}</b><div className="tiny muted">{c.category?.name || 'Uncategorized'}, updated {ago(c.updatedAt)}</div></div></div></td>
                  <td>{c.instructor.name}</td>
                  <td><span className={`chip cap ${c.status === 'published' ? 'chip-success' : 'chip-warning'}`}>{c.status}</span></td>
                  <td>{c.studentCount}</td>
                  <td>{c.reviewCount ? <Stars value={c.rating} size={12} /> : <span className="muted small">None</span>}</td>
                  <td>{money(c.price)}</td>
                  <td><button className={`btn btn-sm ${c.featured ? 'btn-soft' : 'btn-ghost'}`} onClick={() => feature(c)}><Sparkles size={14} />{c.featured ? 'Featured' : 'Feature'}</button></td>
                  <td><div className="row gap-xs" style={{ justifyContent: 'flex-end' }}>
                    <Link className="icon-btn" to={`/courses/${c.slug}`} aria-label="View"><Eye size={16} /></Link>
                    <Link className="icon-btn" to={`/instructor/courses/${c.id}`} aria-label="Edit"><Pencil size={16} /></Link>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="card card-pad">
        <div className="card-head"><h3>Categories</h3></div>
        <div className="cat-pills">
          {cats?.categories.map((c) => (
            <span key={c.id} className="pill"><Icon name={c.icon} size={15} />{c.name}<span className="muted small">{c.courseCount}</span><button onClick={() => delCat(c)} aria-label={`Delete ${c.name}`}><Trash2 size={13} /></button></span>
          ))}
        </div>
        <form className="row gap-sm" style={{ maxWidth: 480 }} onSubmit={addCat}>
          <input className="input" required minLength={2} placeholder="New category name" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
          <button className="btn btn-primary"><Plus size={16} />Add</button>
        </form>
      </div>
    </div>
  );
}
