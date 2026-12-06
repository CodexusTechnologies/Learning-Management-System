import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Logo } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <div className="notfound">
      <div className="stack gap-md" style={{ alignItems: 'center' }}>
        <Logo height={40} />
        <h1>404</h1>
        <h2>This page took a study break</h2>
        <p className="muted">The page you are looking for does not exist or was moved.</p>
        <Link to="/" className="btn btn-primary"><Home size={17} />Back to home</Link>
      </div>
    </div>
  );
}
