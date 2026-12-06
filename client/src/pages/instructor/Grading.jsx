import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Send } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, useDocumentTitle } from '../../lib/hooks.js';
import { ago } from '../../lib/format.js';
import { Avatar, Empty, Loader, PageHeader, Tabs, useToast } from '../../components/ui.jsx';

function GradeForm({ submission, onDone }) {
  const [grade, setGrade] = useState(85);
  const [feedback, setFeedback] = useState('');
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault();
    try { await api.post(`/instructor/submissions/${submission.id}/grade`, { grade: Number(grade), feedback }); toast('Grade sent to the learner'); onDone(); } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <form className="stack gap-sm" onSubmit={submit}>
      <div className="row gap-md">
        <div className="field" style={{ width: 140 }}><label>Score out of 100</label><input className="input" type="number" min="0" max="100" required value={grade} onChange={(e) => setGrade(e.target.value)} /></div>
        <div className="field grow"><label>Feedback</label><input className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="What went well and what to improve" /></div>
      </div>
      <div><button className="btn btn-primary btn-sm"><Send size={14} />Submit grade</button></div>
    </form>
  );
}

export default function Grading() {
  useDocumentTitle('Grading');
  const [status, setStatus] = useState('submitted');
  const { data, loading, reload } = useApi(`/instructor/submissions?status=${status}`);
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Instructor Studio" title="Grading inbox" subtitle="Review assignment submissions and send feedback to learners." />
      <Tabs value={status} onChange={setStatus} tabs={[{ value: 'submitted', label: 'Awaiting review' }, { value: 'graded', label: 'Graded' }]} />
      {loading && !data ? <Loader /> : data.submissions.length === 0 ? (
        <Empty icon={status === 'submitted' ? CheckCircle2 : ClipboardCheck} title={status === 'submitted' ? 'Inbox zero!' : 'Nothing graded yet'}>{status === 'submitted' ? 'Every submission has been reviewed.' : 'Graded work will appear here.'}</Empty>
      ) : (
        <div className="stack gap-md">
          {data.submissions.map((s) => (
            <div key={s.id} className="card submission">
              <div className="row gap-sm">
                <Avatar name={s.student.name} color={s.student.avatarColor} size={40} />
                <div className="grow"><b>{s.student.name}</b><div className="tiny muted">{s.lesson} in {s.course}, submitted {ago(s.submittedAt)}</div></div>
                {s.status === 'graded' && <span className="chip chip-success">{s.grade} / 100</span>}
              </div>
              <div className="submission-content">{s.content}</div>
              {s.status === 'graded' ? (s.feedback && <p className="small muted"><b>Your feedback:</b> {s.feedback}</p>) : <GradeForm submission={s} onDone={reload} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
