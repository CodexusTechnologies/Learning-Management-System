import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './lib/auth.jsx';
import { AppShell, PublicLayout } from './components/Layout.jsx';
import { Loader } from './components/ui.jsx';

import Landing from './pages/Landing.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Catalog from './pages/Catalog.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyLearning from './pages/MyLearning.jsx';
import { CertificateList, CertificateView, VerifyCertificate } from './pages/Certificates.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

const Player = lazy(() => import('./pages/Player.jsx'));
const InstructorDashboard = lazy(() => import('./pages/instructor/InstructorDashboard.jsx'));
const CourseEditor = lazy(() => import('./pages/instructor/CourseEditor.jsx'));
const Grading = lazy(() => import('./pages/instructor/Grading.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses.jsx'));

function RequireAuth({ roles, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

/** Signed in visitors browse inside the app shell, guests get the public site. */
function AdaptiveLayout() {
  const { user, ready } = useAuth();
  if (!ready) return <Loader />;
  return user ? <AppShell /> : <PublicLayout />;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <ScrollTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/verify" element={<VerifyCertificate />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/certificates/:code" element={<CertificateView />} />

        <Route element={<AdaptiveLayout />}>
          <Route path="/courses" element={<Catalog />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Route>

        <Route element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-learning" element={<MyLearning />} />
          <Route path="/certificates" element={<CertificateList />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/instructor" element={<RequireAuth roles={['instructor', 'admin']}><InstructorDashboard /></RequireAuth>} />
          <Route path="/instructor/courses/:id" element={<RequireAuth roles={['instructor', 'admin']}><CourseEditor /></RequireAuth>} />
          <Route path="/instructor/grading" element={<RequireAuth roles={['instructor', 'admin']}><Grading /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth roles={['admin']}><AdminDashboard /></RequireAuth>} />
          <Route path="/admin/users" element={<RequireAuth roles={['admin']}><AdminUsers /></RequireAuth>} />
          <Route path="/admin/courses" element={<RequireAuth roles={['admin']}><AdminCourses /></RequireAuth>} />
        </Route>

        <Route path="/learn/:slug" element={<RequireAuth><Player /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
