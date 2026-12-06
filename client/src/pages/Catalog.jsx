import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, Search, SearchX } from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { CourseCard, Empty, Loader, PageHeader } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

export default function Catalog() {
  useDocumentTitle('Explore courses');
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const category = params.get('category') || '';
  const level = params.get('level') || '';
  const sort = params.get('sort') || 'popular';
  const price = params.get('price') || '';

  useEffect(() => setSearch(params.get('search') || ''), [params]);

  const qs = new URLSearchParams({ search: params.get('search') || '', category, level, sort, price }).toString();
  const { data, loading } = useApi(`/courses?${qs}`);
  const { data: cats } = useApi('/categories');

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  const body = (
    <>
      <PageHeader eyebrow="Course catalog" title="Explore courses" subtitle="Learn in demand skills from expert instructors, at your own pace." />
      <div className="cat-pills">
        <button className={`pill ${!category ? 'active' : ''}`} onClick={() => update('category', '')}><LayoutGrid size={15} />All</button>
        {cats?.categories.map((c) => (
          <button key={c.id} className={`pill ${category === c.slug ? 'active' : ''}`} onClick={() => update('category', c.slug)}>
            <Icon name={c.icon} size={15} />{c.name}
          </button>
        ))}
      </div>
      <div className="filters">
        <form className="search" onSubmit={(e) => { e.preventDefault(); update('search', search); }}>
          <Search size={17} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or instructor" aria-label="Search the catalog" />
        </form>
        <select className="select" value={level} onChange={(e) => update('level', e.target.value)} aria-label="Level">
          <option value="">All levels</option>
          {['Beginner', 'Intermediate', 'Advanced', 'All Levels'].map((l) => <option key={l}>{l}</option>)}
        </select>
        <select className="select" value={price} onChange={(e) => update('price', e.target.value)} aria-label="Price">
          <option value="">Any price</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
        <select className="select" value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Sort">
          <option value="popular">Most popular</option>
          <option value="rating">Highest rated</option>
          <option value="newest">Newest</option>
          <option value="price_low">Price: low to high</option>
          <option value="price_high">Price: high to low</option>
        </select>
        {data && <span className="muted small" style={{ marginLeft: 'auto' }}>{data.courses.length} courses found</span>}
      </div>
      {loading && !data ? <Loader /> : data?.courses.length ? (
        <div className="grid-courses">{data.courses.map((c) => <CourseCard key={c.id} course={c} />)}</div>
      ) : (
        <Empty icon={SearchX} title="No courses match your filters">Try a different keyword or clear the filters.</Empty>
      )}
    </>
  );

  return user ? body : <div className="container public-page">{body}</div>;
}
