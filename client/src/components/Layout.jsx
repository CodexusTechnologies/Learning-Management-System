import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, Bell, BookOpen, ChevronDown, ClipboardCheck, Compass, GraduationCap, LayoutDashboard, LogOut, Menu, Moon,
  Search, Settings, ShieldCheck, Sun, Trophy, Users, X, Presentation, Library, BadgeCheck,
} from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { useTheme } from '../lib/theme.jsx';
import { api } from '../lib/api.js';
import { ago, levelFor } from '../lib/format.js';
import { Avatar, Logo } from './ui.jsx';

function navFor(role) {
  const learner = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/courses', label: 'Explore Courses', icon: Compass },
    { to: '/my-learning', label: 'My Learning', icon: BookOpen },
    { to: '/certificates', label: 'Certificates', icon: Award },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ];
  const instructor = [
    { to: '/instructor', label: 'Instructor Studio', icon: Presentation, end: true },
    { to: '/instructor/grading', label: 'Grading', icon: ClipboardCheck },
  ];
  const admin = [
    { to: '/admin', label: 'Admin Overview', icon: ShieldCheck, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/courses', label: 'Course Catalog', icon: Library },
  ];
  if (role === 'admin') return [{ title: 'Administration', items: admin }, { title: 'Teaching', items: instructor }, { title: 'Learning', items: learner }];
  if (role === 'instructor') return [{ title: 'Teaching', items: instructor }, { title: 'Learning', items: learner }];
  return [{ title: 'Learning', items: learner }];
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ unread: 0, notifications: [] });
  const ref = useRef();
  const navigate = useNavigate();

  const load = () => api.get('/notifications').then(setData).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const markAll = async () => { await api.post('/notifications/read-all'); load(); };

  return (
    <div className="dropdown" ref={ref}>
      <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="Notifications">
        <Bell size={19} />
        {data.unread > 0 && <span className="dot-badge">{data.unread}</span>}
      </button>
      {open && (
        <div className="dropdown-menu notif-menu card">
          <div className="row between notif-head">
            <b>Notifications</b>
            {data.unread > 0 && <button className="link-btn" onClick={markAll}>Mark all as read</button>}
          </div>
          <div className="notif-list">
            {data.notifications.length === 0 && <p className="muted small pad">You are all caught up.</p>}
            {data.notifications.map((n) => (
              <button key={n.id} className={`notif ${n.read ? '' : 'unread'}`} onClick={() => { setOpen(false); if (n.link) navigate(n.link); }}>
                <span className="notif-dot" />
                <span className="stack gap-xs">
                  <b>{n.title}</b>
                  {n.body && <span className="muted small clamp-2">{n.body}</span>}
                  <span className="muted tiny">{ago(n.createdAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const navigate = useNavigate();
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div className="dropdown" ref={ref}>
      <button className="user-chip" onClick={() => setOpen((o) => !o)}>
        <Avatar name={user.name} color={user.avatarColor} size={34} />
        <span className="user-chip-text">
          <b>{user.name}</b>
          <span className="tiny muted cap">{user.role}</span>
        </span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="dropdown-menu card menu-list">
          <Link to="/profile" onClick={() => setOpen(false)}><Settings size={16} />Profile and settings</Link>
          <Link to="/certificates" onClick={() => setOpen(false)}><BadgeCheck size={16} />My certificates</Link>
          <button onClick={() => { logout(); navigate('/'); }}><LogOut size={16} />Sign out</button>
        </div>
      )}
    </div>
  );
}

export function AppShell() {
  const { user } = useAuth();
  const [theme, toggleTheme] = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setMobileOpen(false), [location.pathname]);
  const lvl = levelFor(user.xp);

  return (
    <div className={`shell ${mobileOpen ? 'nav-open' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <Logo to="/" height={36} variant="dark" />
          <button className="icon-btn mobile-only on-dark" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="side-nav">
          {navFor(user.role).map((group) => (
            <div key={group.title} className="nav-group">
              <div className="nav-title">{group.title}</div>
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className="nav-link">
                  <item.icon size={18} />{item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {user.role === 'student' && (
          <div className="side-card">
            <div className="row between"><span className="tiny upper">Level {lvl.level}</span><span className="tiny">{user.xp} XP</span></div>
            <div className="progress progress-sm on-dark"><div className="progress-bar" style={{ width: `${lvl.progress}%` }} /></div>
            <span className="tiny">{lvl.toNext} XP to level {lvl.level + 1}</span>
          </div>
        )}
        {user.role !== 'student' && (
          <div className="side-card">
            <GraduationCap size={22} />
            <b>Codexus LMS</b>
            <span className="tiny">Enterprise Edition v1.0</span>
          </div>
        )}
      </aside>
      <div className="main-col">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <form className="search" onSubmit={(e) => { e.preventDefault(); navigate(`/courses?search=${encodeURIComponent(q)}`); }}>
            <Search size={17} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses, skills and instructors" aria-label="Search courses" />
          </form>
          <div className="row gap-sm">
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
            <NotificationBell />
            <UserMenu />
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
      <div className="scrim" onClick={() => setMobileOpen(false)} />
    </div>
  );
}

export function PublicLayout() {
  const { user } = useAuth();
  const [theme, toggleTheme] = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <div className="public">
      <header className="public-nav">
        <div className="container row between">
          <Logo height={38} />
          <nav className={`public-links ${open ? 'open' : ''}`}>
            <NavLink to="/courses">Courses</NavLink>
            <NavLink to="/leaderboard">Leaderboard</NavLink>
            <NavLink to="/verify">Verify Certificate</NavLink>
            <a href="/#features">Features</a>
            <a href="/#pricing">Pricing</a>
          </nav>
          <div className="row gap-sm">
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
            {user ? (
              <Link className="btn btn-primary" to={user.role === 'admin' ? '/admin' : user.role === 'instructor' ? '/instructor' : '/dashboard'}>Open Dashboard</Link>
            ) : (
              <>
                <Link className="btn btn-ghost hide-sm" to="/login">Sign in</Link>
                <Link className="btn btn-primary" to="/register">Start Free</Link>
              </>
            )}
            <button className="icon-btn mobile-only" onClick={() => setOpen((o) => !o)} aria-label="Menu"><Menu size={20} /></button>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="footer">
        <div className="container footer-grid">
          <div className="stack gap-sm">
            <Logo variant="dark" height={40} />
            <p className="footer-text">Codexus LMS is the complete platform to create, sell and deliver world class learning experiences. Built with care by Codexus Technologies.</p>
          </div>
          <div className="stack gap-xs">
            <b>Platform</b>
            <Link to="/courses">Course catalog</Link>
            <Link to="/leaderboard">Leaderboard</Link>
            <Link to="/verify">Verify a certificate</Link>
          </div>
          <div className="stack gap-xs">
            <b>For teams</b>
            <a href="/#features">Features</a>
            <a href="/#roles">Instructors and admins</a>
            <a href="/#pricing">Pricing</a>
          </div>
          <div className="stack gap-xs">
            <b>Company</b>
            <span>Codexus Technologies</span>
            <a href="https://github.com/CodexusTechnologies" target="_blank" rel="noreferrer">GitHub</a>
            <a href="/#pricing">Enterprise licensing</a>
          </div>
        </div>
        <div className="container footer-bottom">© {new Date().getFullYear()} Codexus Technologies. All rights reserved.</div>
      </footer>
    </div>
  );
}
