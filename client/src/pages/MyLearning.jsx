import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, PlayCircle } from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { date } from '../lib/format.js';
import { CourseCover, Empty, Loader, PageHeader, Progress, Tabs } from '../components/ui.jsx';

export default function MyLearning() {
  useDocumentTitle('My learning');
  const { data, loading } = useApi('/me/courses');
  const [tab, setTab] = useState('progress');
  if (loading && !data) return <Loader />;
  const courses = data.courses;
  const filtered = courses.filter((c) => (tab === 'all' ? true : tab === 'completed' ? c.completedAt : !c.completedAt));

  return (
    <div className="fade-in">
      <PageHeader eyebrow="Your library" title="My learning" subtitle="Every course you are enrolled in, with your progress." actions={<Link to="/courses" className="btn btn-primary">Find more courses</Link>} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'progress', label: 'In progress', count: courses.filter((c) => !c.completedAt).length },
        { value: 'completed', label: 'Completed', count: courses.filter((c) => c.completedAt).length },
        { value: 'all', label: 'All courses', count: courses.length },
      ]} />
      {filtered.length === 0 ? (
        <Empty icon={BookOpen} title="Nothing here yet" action={<Link to="/courses" className="btn btn-primary">Browse catalog</Link>}>Courses you enroll in will appear here.</Empty>
      ) : (
        <div className="grid-courses">
          {filtered.map((c) => (
            <div key={c.id} className="card course-card hoverable">
              <CourseCover hue={c.coverHue} icon={c.coverIcon} title={c.category?.name} />
              <div className="course-card-body">
                <h3 className="course-card-title">{c.title}</h3>
                <span className="small muted">{c.instructor.name}</span>
                <Progress value={c.progress.percent} />
                <div className="row between small muted"><span>{c.progress.done} of {c.progress.total} lessons</span><b style={{ color: 'var(--text)' }}>{c.progress.percent}%</b></div>
                <span className="tiny muted">Enrolled {date(c.enrolledAt)}</span>
                <div className="row gap-sm" style={{ marginTop: 'auto' }}>
                  <Link to={`/learn/${c.slug}`} className="btn btn-primary btn-sm grow"><PlayCircle size={15} />{c.completedAt ? 'Review' : c.progress.done ? 'Continue' : 'Start'}</Link>
                  {c.completedAt && <Link to="/certificates" className="btn btn-soft btn-sm"><Award size={15} />Certificate</Link>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
