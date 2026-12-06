import { useState } from 'react';
import { Flame, KeyRound, Save, Zap } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { api } from '../lib/api.js';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { date, levelFor, number } from '../lib/format.js';
import { Avatar, PageHeader, Progress, useToast } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

const SWATCHES = ['#020181', '#0891b2', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#2563eb', '#0d9488', '#9333ea', '#c2410c'];

export default function Profile() {
  useDocumentTitle('Profile');
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { data: badgeData } = useApi('/me/badges');
  const [form, setForm] = useState({ name: user.name, headline: user.headline || '', bio: user.bio || '', avatarColor: user.avatarColor });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const lvl = levelFor(user.xp);

  const save = async (e) => {
    e.preventDefault();
    try { const d = await api.patch('/auth/me', form); setUser(d.user); toast('Profile updated'); } catch (err) { toast(err.message, 'error'); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    try { await api.post('/auth/me/password', pw); setPw({ currentPassword: '', newPassword: '' }); toast('Password changed'); } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="stack gap-lg fade-in">
      <PageHeader eyebrow="Account" title="Profile and settings" />
      <div className="card profile-hero">
        <Avatar name={form.name} color={form.avatarColor} size={86} />
        <div className="grow stack gap-xs">
          <h2>{user.name}</h2>
          <span className="muted">{user.headline || 'Add a headline to tell others about you'}</span>
          <span className="tiny muted cap">{user.role} since {date(user.createdAt)}</span>
        </div>
        <div className="stack gap-sm" style={{ minWidth: 220 }}>
          <div className="row between small"><b>Level {lvl.level}</b><span className="muted">{lvl.toNext} XP to go</span></div>
          <Progress value={lvl.progress} />
          <div className="row gap-md small"><span className="row gap-xs"><Zap size={15} color="var(--accent)" />{number(user.xp)} XP</span><span className="row gap-xs"><Flame size={15} color="var(--orange)" />{user.streak} day streak</span></div>
        </div>
      </div>

      <div className="grid-main">
        <div className="stack gap-lg">
          <form className="card card-pad stack gap-md" onSubmit={save}>
            <h3>Public profile</h3>
            <div className="form-grid">
              <div className="field"><label>Full name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="field"><label>Headline</label><input className="input" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="Aspiring data scientist" /></div>
              <div className="field full"><label>About you</label><textarea className="textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
              <div className="field full">
                <label>Avatar color</label>
                <div className="color-swatches">{SWATCHES.map((c) => <button type="button" key={c} className={form.avatarColor === c ? 'active' : ''} style={{ background: c }} onClick={() => setForm({ ...form, avatarColor: c })} aria-label={`Color ${c}`} />)}</div>
              </div>
            </div>
            <div><button className="btn btn-primary"><Save size={16} />Save changes</button></div>
          </form>
          <form className="card card-pad stack gap-md" onSubmit={changePw}>
            <h3>Security</h3>
            <div className="form-grid">
              <div className="field"><label>Current password</label><input className="input" type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
              <div className="field"><label>New password</label><input className="input" type="password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
            </div>
            <div><button className="btn btn-ghost"><KeyRound size={16} />Change password</button></div>
          </form>
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>Badges</h3><span className="small muted">{badgeData?.badges.filter((b) => b.earnedAt).length || 0} of {badgeData?.badges.length || 0}</span></div>
          <div className="badge-grid">
            {badgeData?.badges.map((b) => (
              <div key={b.code} className={`badge-tile ${b.earnedAt ? '' : 'locked'}`} title={b.description}>
                <div className="badge-medal"><Icon name={b.icon} size={22} /></div>
                <b className="tiny">{b.name}</b>
                <span className="tiny muted">{b.earnedAt ? `Earned ${date(b.earnedAt)}` : b.description}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
