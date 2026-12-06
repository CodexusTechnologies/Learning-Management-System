import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { BookOpen, CheckCircle2, Clock, Loader2, Star, Users, X, AlertCircle } from 'lucide-react';
import Icon from './Icon.jsx';
import { useTheme } from '../lib/theme.jsx';
import { compact, duration, initials, money } from '../lib/format.js';

export function Logo({ variant, height = 34, to = '/' }) {
  const [theme] = useTheme();
  const src = (variant || (theme === 'dark' ? 'dark' : 'light')) === 'dark' ? '/logo-dark.png' : '/logo-light.png';
  return (
    <Link to={to} className="logo" aria-label="Codexus Technologies home">
      <img src={src} alt="Codexus Technologies" style={{ height }} />
    </Link>
  );
}

export function Avatar({ name, color = '#020181', size = 36 }) {
  return (
    <span className="avatar" style={{ background: color, width: size, height: size, fontSize: size * 0.38 }} title={name}>
      {initials(name)}
    </span>
  );
}

export function Stars({ value = 0, size = 14, showValue = true }) {
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {showValue && <b>{Number(value || 0).toFixed(1)}</b>}
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? 'on' : ''} fill={i <= Math.round(value) ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

export function Progress({ value = 0, size = 'md', label }) {
  return (
    <div className={`progress progress-${size}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-bar" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      {label && <span className="progress-label">{label}</span>}
    </div>
  );
}

export function Ring({ value = 0, size = 64, stroke = 7, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="ring-track" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="ring-value" fill="none"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, value)) / 100} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="ring-center">{children ?? `${value}%`}</div>
    </div>
  );
}

export function CourseCover({ hue = 220, icon = 'BookOpen', title, size = 'md' }) {
  const style = {
    background: `radial-gradient(circle at 85% 15%, hsla(${(hue + 40) % 360}, 95%, 70%, .55), transparent 45%),
      radial-gradient(circle at 10% 90%, hsla(${(hue + 320) % 360}, 90%, 55%, .45), transparent 50%),
      linear-gradient(135deg, hsl(${hue}, 85%, 22%), hsl(${(hue + 25) % 360}, 80%, 42%))`,
  };
  return (
    <div className={`cover cover-${size}`} style={style}>
      <div className="cover-grid" />
      <div className="cover-icon"><Icon name={icon} size={size === 'lg' ? 64 : size === 'sm' ? 22 : 40} strokeWidth={1.6} /></div>
      {title && size !== 'sm' && <div className="cover-title">{title}</div>}
    </div>
  );
}

export function CourseCard({ course, progress }) {
  return (
    <Link to={`/courses/${course.slug}`} className="course-card card hoverable">
      <CourseCover hue={course.coverHue} icon={course.coverIcon} title={course.category?.name} />
      <div className="course-card-body">
        <div className="row gap-sm muted small">
          <span className="chip">{course.level}</span>
          {course.featured && <span className="chip chip-accent">Bestseller</span>}
        </div>
        <h3 className="course-card-title">{course.title}</h3>
        <p className="muted small clamp-2">{course.instructor?.name}</p>
        {progress ? (
          <div className="stack gap-xs">
            <Progress value={progress.percent} size="sm" />
            <span className="small muted">{progress.percent}% complete, {progress.done} of {progress.total} lessons</span>
          </div>
        ) : (
          <>
            <div className="row gap-sm small">
              <Stars value={course.rating} size={13} />
              <span className="muted">({compact(course.reviewCount)})</span>
            </div>
            <div className="row between small muted">
              <span className="row gap-xs"><Clock size={14} />{duration(course.durationMin)}</span>
              <span className="row gap-xs"><BookOpen size={14} />{course.lessonCount} lessons</span>
              <span className="row gap-xs"><Users size={14} />{compact(course.studentCount)}</span>
            </div>
            <div className="course-price">{money(course.price)}</div>
          </>
        )}
      </div>
    </Link>
  );
}

export function StatCard({ icon: IconCmp, label, value, hint, tone = 'navy' }) {
  return (
    <div className="card stat-card">
      <div className={`stat-icon tone-${tone}`}><IconCmp size={20} /></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </div>
  );
}

export function Loader({ label = 'Loading' }) {
  return <div className="loader"><Loader2 className="spin" size={28} /><span>{label}</span></div>;
}

export function ErrorState({ error }) {
  return <div className="empty"><AlertCircle size={36} /><h3>Something went wrong</h3><p className="muted">{error?.message}</p></div>;
}

export function Empty({ icon: IconCmp = BookOpen, title, children, action }) {
  return (
    <div className="empty">
      <div className="empty-icon"><IconCmp size={28} /></div>
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}

export function Markdown({ source }) {
  const html = useMemo(() => DOMPurify.sanitize(marked.parse(source || '', { gfm: true, breaks: false })), [source]);
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Modal({ title, onClose, children, width = 560 }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal card" style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} className={`tab ${value === t.value ? 'active' : ''}`} onClick={() => onChange(t.value)}>
          {t.label}{t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="row gap-sm wrap">{actions}</div>}
    </div>
  );
}

/* Toast notifications */
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = 'success') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            {t.tone === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
