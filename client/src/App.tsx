import { lazy, Suspense, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ErrorBox, Skeleton } from './components/ui';
import { useAuth } from './hooks/useAuth';
import Landing from './pages/Landing';
import { Forgot, LoginPage, Reset, Setup, Signup } from './pages/Auth';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Coach = lazy(() => import('./pages/Coach'));
const Workouts = lazy(() => import('./pages/Workouts'));
const Nutrition = lazy(() => import('./pages/Nutrition'));
const Habits = lazy(() => import('./pages/Habits'));
const Progress = lazy(() => import('./pages/Progress'));
const ProfilePage = lazy(() => import('./pages/Profile'));

function Private({ children, needsProfile = true }: { children: ReactNode; needsProfile?: boolean }) {
  const { user, profile } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (needsProfile && !profile) return <Navigate to="/setup" replace />;
  return <>{children}</>;
}
function Guest({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  return user ? <Navigate to={profile ? '/app' : '/setup'} replace /> : <>{children}</>;
}

export default function App() {
  const { loading, error } = useAuth();
  if (loading) return <div className="mx-auto max-w-5xl space-y-4 p-8"><Skeleton className="h-14" /><Skeleton className="h-64" /><Skeleton className="h-40" /></div>;
  if (error) return <div className="mx-auto max-w-xl p-8"><ErrorBox message={error} onRetry={() => location.reload()} /></div>;
  return (
    <Suspense fallback={<div className="p-8 lg:pl-72"><Skeleton className="h-64" /></div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Guest><LoginPage /></Guest>} />
        <Route path="/signup" element={<Guest><Signup /></Guest>} />
        <Route path="/forgot-password" element={<Forgot />} />
        <Route path="/reset-password" element={<Reset />} />
        <Route path="/setup" element={<Private needsProfile={false}><Setup /></Private>} />
        <Route path="/app" element={<Private><Layout /></Private>}>
          <Route index element={<Dashboard />} />
          <Route path="coach" element={<Coach />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="habits" element={<Habits />} />
          <Route path="progress" element={<Progress />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<div className="p-16 text-center"><h1 className="text-3xl font-bold">Page not found</h1><Link className="btn-primary mt-6" to="/">Go home</Link></div>} />
      </Routes>
    </Suspense>
  );
}
