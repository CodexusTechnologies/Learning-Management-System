import { useState } from 'react';
import { Award, Flame, Medal, Trophy, Zap } from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { levelFor, number } from '../lib/format.js';
import { Avatar, Loader, PageHeader, Tabs } from '../components/ui.jsx';

const PODIUM_COLORS = ['#f5b62a', '#9aa4b8', '#cd7f32'];

export default function Leaderboard() {
  useDocumentTitle('Leaderboard');
  const { user } = useAuth();
  const [period, setPeriod] = useState('all');
  const { data, loading } = useApi(`/leaderboard?period=${period}`);

  const body = (
    <div className="fade-in">
      <PageHeader eyebrow="Community" title="Leaderboard" subtitle="Earn XP by completing lessons, acing quizzes and helping others." />
      <Tabs value={period} onChange={setPeriod} tabs={[{ value: 'all', label: 'All time' }, { value: 'week', label: 'This week' }]} />
      {loading && !data ? <Loader /> : (
        <>
          <div className="podium">
            {[1, 0, 2].map((i) => {
              const p = data.leaders[i];
              if (!p) return <div key={i} />;
              return (
                <div key={p.id} className={`card podium-card ${i === 0 ? 'first' : ''}`}>
                  <div className="podium-rank" style={{ background: PODIUM_COLORS[i] }}>{i + 1}</div>
                  {i === 0 && <Trophy size={28} color="#f5b62a" />}
                  <Avatar name={p.name} color={p.avatarColor} size={i === 0 ? 76 : 62} />
                  <b style={{ fontSize: i === 0 ? 18 : 16 }}>{p.name}</b>
                  <span className="small muted">{p.headline}</span>
                  <div className="row gap-md small mt-sm">
                    <span className="row gap-xs"><Zap size={15} color="var(--accent)" /><b>{number(p.xp)}</b> XP</span>
                    <span className="row gap-xs"><Flame size={15} color="var(--orange)" />{p.streak}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="card table-wrap">
            <table className="table">
              <thead><tr><th>Rank</th><th>Learner</th><th>Level</th><th>XP</th><th>Streak</th><th>Badges</th><th>Certificates</th></tr></thead>
              <tbody>
                {data.leaders.map((p) => (
                  <tr key={p.id} className={`leader-row ${p.isMe ? 'me' : ''}`}>
                    <td><b>{p.rank <= 3 ? <Medal size={18} color={PODIUM_COLORS[p.rank - 1]} /> : `#${p.rank}`}</b></td>
                    <td><div className="row gap-sm"><Avatar name={p.name} color={p.avatarColor} size={32} /><div><b>{p.name}</b>{p.isMe && <span className="chip chip-brand" style={{ marginLeft: 8 }}>You</span>}<div className="tiny muted">{p.headline}</div></div></div></td>
                    <td><span className="chip chip-brand">Level {levelFor(p.xp).level}</span></td>
                    <td><b>{number(p.xp)}</b></td>
                    <td><span className="row gap-xs"><Flame size={15} color="var(--orange)" />{p.streak} days</span></td>
                    <td><span className="row gap-xs"><Medal size={15} color="#f5b62a" />{p.badges}</span></td>
                    <td><span className="row gap-xs"><Award size={15} color="var(--violet)" />{p.certificates}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
  return user ? body : <div className="container public-page">{body}</div>;
}
