import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Award, BadgeCheck, Copy, Linkedin, Printer, Search, ShieldCheck } from 'lucide-react';
import { useApi, useDocumentTitle } from '../lib/hooks.js';
import { date } from '../lib/format.js';
import { CourseCover, Empty, ErrorState, Loader, PageHeader, useToast } from '../components/ui.jsx';

export function CertificateList() {
  useDocumentTitle('Certificates');
  const { data, loading } = useApi('/me/certificates');
  if (loading && !data) return <Loader />;
  return (
    <div className="fade-in">
      <PageHeader eyebrow="Achievements" title="My certificates" subtitle="Every certificate has a unique code that employers can verify publicly." />
      {data.certificates.length === 0 ? (
        <Empty icon={Award} title="No certificates yet" action={<Link to="/my-learning" className="btn btn-primary">Continue learning</Link>}>Complete every lesson in a course to earn your first certificate.</Empty>
      ) : (
        <div className="grid-courses">
          {data.certificates.map((c) => (
            <Link key={c.code} to={`/certificates/${c.code}`} className="card cert-list-card hoverable">
              <CourseCover hue={c.course.coverHue} icon={c.course.coverIcon} title="Certificate" />
              <div className="course-card-body">
                <h3 className="course-card-title">{c.course.title}</h3>
                <span className="small muted">Instructor: {c.instructor}</span>
                <div className="row between small"><span className="chip chip-success"><BadgeCheck size={13} />Verified</span><span className="muted">{date(c.issuedAt)}</span></div>
                <code className="tiny muted">{c.code}</code>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function CertificateView() {
  const { code } = useParams();
  const { data, loading, error } = useApi(`/certificates/${code}`);
  const toast = useToast();
  useDocumentTitle('Certificate of completion');
  if (loading && !data) return <Loader />;
  if (error) return <div className="cert-page"><ErrorState error={error} /><div className="row center"><Link to="/verify" className="btn btn-primary">Verify another code</Link></div></div>;
  const c = data.certificate;
  const url = window.location.href;

  return (
    <div className="cert-page">
      <div className="row between wrap gap-sm no-print" style={{ maxWidth: 1000, margin: '0 auto 20px' }}>
        <button className="btn btn-ghost" onClick={() => window.history.length > 1 ? window.history.back() : (window.location.href = '/')}><ArrowLeft size={16} />Back</button>
        <div className="row gap-sm wrap">
          <span className="chip chip-success"><ShieldCheck size={14} />Verified authentic by Codexus LMS</span>
          <button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(url); toast('Verification link copied'); }}><Copy size={16} />Copy link</button>
          <a className="btn btn-ghost" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(c.course.title)}&organizationName=Codexus%20Technologies&certId=${c.code}&certUrl=${encodeURIComponent(url)}`}><Linkedin size={16} />Add to LinkedIn</a>
          <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} />Print or save PDF</button>
        </div>
      </div>
      <div className="certificate fade-in">
        <div className="cert-corner a" /><div className="cert-corner b" />
        <div className="cert-head">
          <img src="/logo-light.png" alt="Codexus Technologies" style={{ height: 46 }} />
          <div style={{ textAlign: 'right', fontSize: 12, color: '#5f6787' }}>Certificate ID<br /><b style={{ color: '#0c0f2e', fontSize: 14 }}>{c.code}</b></div>
        </div>
        <div className="cert-body">
          <div className="cert-title">Certificate of Completion</div>
          <p style={{ color: '#5f6787', marginTop: 14 }}>This is proudly presented to</p>
          <div className="cert-name">{c.learner}</div>
          <p style={{ color: '#5f6787' }}>for successfully completing the course</p>
          <div className="cert-course">{c.course.title}</div>
          <p style={{ color: '#5f6787', fontSize: 13.5, marginTop: 6 }}>{c.course.level} level, approximately {c.course.hours} {c.course.hours === 1 ? 'hour' : 'hours'} of learning, including all lessons and assessments</p>
        </div>
        <div className="cert-foot">
          <div className="cert-sign"><b style={{ fontSize: 15 }}>{c.instructor}</b><br />Course Instructor</div>
          <div className="cert-seal"><div><Award size={30} /><div style={{ marginTop: 4 }}>CODEXUS<br />VERIFIED</div></div></div>
          <div className="cert-sign" style={{ textAlign: 'right' }}><b style={{ fontSize: 15 }}>{date(c.issuedAt)}</b><br />Date of issue</div>
        </div>
      </div>
      <p className="muted small no-print" style={{ textAlign: 'center', marginTop: 20 }}>Verify this certificate at any time at {window.location.origin}/verify using the ID above.</p>
    </div>
  );
}

export function VerifyCertificate() {
  useDocumentTitle('Verify a certificate');
  const [code, setCode] = useState('');
  const navigate = useNavigate();
  return (
    <div className="container public-page" style={{ maxWidth: 640 }}>
      <div className="card card-pad stack gap-md fade-in" style={{ padding: 40, textAlign: 'center', alignItems: 'center' }}>
        <div className="celebrate-icon" style={{ margin: 0 }}><ShieldCheck size={42} /></div>
        <h1>Verify a certificate</h1>
        <p className="muted">Enter the certificate ID printed on any Codexus LMS certificate to confirm it is authentic.</p>
        <form className="row gap-sm" style={{ width: '100%' }} onSubmit={(e) => { e.preventDefault(); if (code.trim()) navigate(`/certificates/${code.trim().toUpperCase()}`); }}>
          <div className="search" style={{ maxWidth: 'none' }}><Search size={17} /><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CDX-XXXXXXXX-XXXX" aria-label="Certificate ID" /></div>
          <button className="btn btn-primary">Verify</button>
        </form>
      </div>
    </div>
  );
}
