import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Logo } from '../assets/Logo';
import { ProfileForm } from '../components/ProfileForm';
import { Field, Spinner, ThemeToggle } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { api } from '../services/api';

function Shell({ title, text, children, wide = false }: { title: string; text: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex items-center justify-between p-4"><Link to="/"><Logo /></Link><ThemeToggle /></div>
      <main className={`m-auto w-full p-4 ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
        <div className="card !p-7">
          <h1 className="text-2xl font-bold">{title}</h1><p className="mt-1 mb-6 text-sm text-muted">{text}</p>
          {children}
        </div>
      </main>
    </div>
  );
}

const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e);
const passwordError = (p: string) => (p.length < 8 || !/[A-Za-z]/.test(p) || !/\d/.test(p) ? 'At least 8 characters with a letter and a number' : '');

function Credentials({ mode }: { mode: 'login' | 'register' }) {
  const { signIn } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!emailOk(email)) err.email = 'Enter a valid email';
    if (mode === 'register') {
      if (passwordError(password)) err.password = passwordError(password);
      if (confirm !== password) err.confirm = 'Passwords do not match';
    } else if (!password) err.password = 'Enter your password';
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    try { await signIn(mode, email, password); } catch (x: any) { toast(x.message, 'error'); setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Email" error={errors.email}><input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label="Password" error={errors.password}><input className="input" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
      {mode === 'register' && <Field label="Confirm password" error={errors.confirm}><input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>}
      <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />}{mode === 'login' ? 'Log in' : 'Create account'}</button>
    </form>
  );
}

const link = 'font-semibold text-accent hover:underline';

export const LoginPage = () => (
  <Shell title="Welcome back" text="Log in to continue your journey.">
    <Credentials mode="login" />
    <p className="mt-5 flex flex-wrap justify-between gap-2 text-sm"><Link className={link} to="/forgot-password">Forgot password?</Link><span className="text-muted">New here? <Link className={link} to="/signup">Sign up</Link></span></p>
  </Shell>
);
export const Signup = () => (
  <Shell title="Create your account" text="Your goals. Your journey. Your buddy.">
    <Credentials mode="register" />
    <p className="mt-5 text-center text-sm text-muted">Already have an account? <Link className={link} to="/login">Log in</Link></p>
  </Shell>
);

export function Forgot() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) return toast('Enter a valid email', 'error');
    setBusy(true);
    try { setSent((await api.post<{ message: string }>('/auth/forgot', { email })).message); } catch (x: any) { toast(x.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Shell title="Forgot password" text="We will create a reset link for your account.">
      {sent ? <p className="rounded-2xl bg-surface2 p-4 text-sm">{sent}</p> : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />}Create reset link</button>
        </form>
      )}
      <p className="mt-5 text-center text-sm"><Link className={link} to="/login">Back to log in</Link></p>
    </Shell>
  );
}

export function Reset() {
  const [params] = useSearchParams();
  const toast = useToast();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [password, setPassword] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (passwordError(password)) return toast(passwordError(password), 'error');
    try {
      await api.post('/auth/reset', { email: params.get('email'), token: params.get('token'), password });
      logout(); toast('Password updated. Log in with your new password.'); navigate('/login');
    } catch (x: any) { toast(x.message, 'error'); }
  }
  return (
    <Shell title="Set a new password" text="Use at least 8 characters with a letter and a number.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password"><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <button className="btn-primary w-full">Update password</button>
      </form>
    </Shell>
  );
}

export function Setup() {
  const navigate = useNavigate();
  return (
    <Shell wide title="Tell us about you" text="This personalises your workouts, meals and AI coach. You can change it any time.">
      <ProfileForm submitLabel="Finish setup" onSaved={() => navigate('/app')} />
    </Shell>
  );
}
