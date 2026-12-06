import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Award, GraduationCap, Presentation, ShieldCheck, Sparkles, Trophy, Users } from 'lucide-react';
import { homeFor, useAuth } from '../lib/auth.jsx';
import { useDocumentTitle } from '../lib/hooks.js';
import { Logo } from '../components/ui.jsx';

const DEMO = [
  { label: 'Learner', email: 'student@codexus.demo', password: 'Student@123', icon: GraduationCap },
  { label: 'Instructor', email: 'instructor@codexus.demo', password: 'Instructor@123', icon: Presentation },
  { label: 'Admin', email: 'admin@codexus.demo', password: 'Admin@123', icon: ShieldCheck },
];

function AuthArt() {
  return (
    <div className="auth-art">
      <Logo variant="dark" height={44} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2>Learning that people actually finish.</h2>
        <ul>
          <li><Sparkles size={20} />Short focused lessons with smart progress tracking</li>
          <li><Trophy size={20} />XP, streaks and badges that build real habits</li>
          <li><Award size={20} />Certificates anyone can verify instantly</li>
          <li><Users size={20} />A community of learners and expert instructors</li>
        </ul>
      </div>
      <p style={{ opacity: 0.6, fontSize: 13 }}>© {new Date().getFullYear()} Codexus Technologies</p>
    </div>
  );
}

export function Login() {
  useDocumentTitle('Sign in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (creds = form) => {
    setBusy(true);
    setError('');
    try {
      const user = await login(creds.email, creds.password);
      navigate(location.state?.from || homeFor(user), { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <AuthArt />
      <div className="auth-form-wrap">
        <form className="auth-form fade-in" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="show-lt-1020"><Logo height={36} /></div>
          <div>
            <h1>Welcome back</h1>
            <p className="muted mt-sm">Sign in to continue learning with Codexus LMS.</p>
          </div>
          <div className="stack gap-sm">
            <span className="small muted" style={{ fontWeight: 650 }}>One click demo access</span>
            <div className="demo-accounts">
              {DEMO.map((d) => (
                <button type="button" key={d.label} className="demo-btn" onClick={() => { setForm(d); submit(d); }} disabled={busy}>
                  <d.icon size={20} />{d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="divider">or sign in with email</div>
          {error && <div className="alert alert-error"><AlertCircle size={16} />{error}</div>}
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" className="input" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" className="input" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
          </div>
          <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'} <ArrowRight size={18} /></button>
          <p className="small muted" style={{ textAlign: 'center' }}>New to Codexus LMS? <Link to="/register" className="link-btn">Create a free account</Link></p>
        </form>
      </div>
    </div>
  );
}

export function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await register(form);
      navigate(homeFor(user), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <AuthArt />
      <div className="auth-form-wrap">
        <form className="auth-form fade-in" onSubmit={submit}>
          <div>
            <h1>Create your account</h1>
            <p className="muted mt-sm">Join free and start learning in less than a minute.</p>
          </div>
          {error && <div className="alert alert-error"><AlertCircle size={16} />{error}</div>}
          <div className="demo-accounts" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {[['student', 'I want to learn', GraduationCap], ['instructor', 'I want to teach', Presentation]].map(([role, label, I]) => (
              <button type="button" key={role} className="demo-btn" style={form.role === role ? { borderColor: 'var(--brand)', background: 'var(--brand-soft)', color: 'var(--brand)', borderStyle: 'solid' } : {}} onClick={() => setForm({ ...form, role })}>
                <I size={20} />{label}
              </button>
            ))}
          </div>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" className="input" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
          </div>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" className="input" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" />
          </div>
          <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Creating account...' : 'Create account'} <ArrowRight size={18} /></button>
          <p className="small muted" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login" className="link-btn">Sign in</Link></p>
        </form>
      </div>
    </div>
  );
}
