import { motion } from 'framer-motion';
import { Apple, Bot, CheckSquare, Dumbbell, LayoutDashboard, LineChart, LogOut, Menu, Settings, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { Logo } from '../assets/Logo';
import { useAuth } from '../hooks/useAuth';
import { useData } from '../hooks/useData';
import { useReminders } from '../hooks/useReminders';
import type { Status } from '../types';
import { ThemeToggle } from './ui';

const NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/coach', label: 'AI Coach', icon: Bot },
  { to: '/app/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/app/nutrition', label: 'Nutrition', icon: Apple },
  { to: '/app/habits', label: 'Habits', icon: CheckSquare },
  { to: '/app/progress', label: 'Progress', icon: LineChart },
  { to: '/app/profile', label: 'Profile & Settings', icon: Settings },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const outlet = useOutlet();
  const { profile, logout } = useAuth();
  const { data: status } = useData<Status>('/status');
  useReminders();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [location.pathname]);

  const nav = (
    <nav className="flex h-full flex-col gap-1 p-4" aria-label="Main">
      <Link to="/app" className="mb-5 px-2"><Logo /></Link>
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) =>
          `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${isActive ? 'bg-accent text-accent-ink' : 'text-muted hover:bg-surface2 hover:text-ink'}`}>
          <Icon className="size-4.5" />{label}
        </NavLink>
      ))}
      <div className="mt-auto space-y-3">
        {status && (
          <p className="rounded-2xl bg-surface2 px-3.5 py-2.5 text-xs text-muted">
            <span className={`mr-2 inline-block size-2 rounded-full ${status.aiMode === 'granite' ? 'bg-accent' : 'bg-amber-500'}`} />
            {status.aiMode === 'granite' ? 'IBM Granite connected' : 'Demo mode: AI not connected'}
          </p>
        )}
        <button className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-surface2" onClick={logout}><LogOut className="size-4.5" />Log out</button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto border-r border-line bg-surface lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)} />
          <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} className="absolute inset-y-0 left-0 w-68 overflow-y-auto bg-surface">
            <button className="icon-btn absolute top-3 right-3" onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-4" /></button>
            {nav}
          </motion.aside>
        </div>
      )}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:px-8">
        <button className="icon-btn lg:!hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-4.5" /></button>
        <span className="lg:hidden"><Logo compact /></span>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link to="/app/profile" className="icon-btn !bg-accent font-display font-bold !text-accent-ink" aria-label="Your profile">{profile?.name[0]?.toUpperCase()}</Link>
        </div>
      </div>
      <motion.main key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl p-4 pb-12 lg:p-8">
        {outlet}
      </motion.main>
    </div>
  );
}
