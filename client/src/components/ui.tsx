import { motion } from 'framer-motion';
import { Loader2, Moon, Sun, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const { dark, setDark } = useTheme();
  return <button className="icon-btn" onClick={() => setDark(!dark)} aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>{dark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}</button>;
}

export const Spinner = () => <Loader2 className="size-4 animate-spin" />;

export function PageHeader({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-bold">{title}</h1>{text && <p className="mt-1 text-muted">{text}</p>}</div>
      {children}
    </header>
  );
}

export function Card({ title, icon: Icon, action, children, className = '' }: { title?: string; icon?: LucideIcon; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 ${className}`}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">{Icon && <Icon className="size-5 text-accent" />}{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center">
      <span className="rounded-full bg-surface2 p-4"><Icon className="size-7 text-accent" /></span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{text}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}

export const Skeleton = ({ className = 'h-32' }: { className?: string }) => <div className={`skeleton ${className}`} aria-hidden />;

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-wrap items-center justify-between gap-3 !border-red-500/50 text-sm" role="alert">
      {message}{onRetry && <button className="btn-ghost" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Ring({ value, size = 140, label }: { value: number; size?: number; label: string }) {
  const r = 52;
  const len = 2 * Math.PI * r;
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${v}%`}>
      <svg viewBox="0 0 120 120" className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="11" className="stroke-surface2" />
        <motion.circle cx="60" cy="60" r={r} fill="none" strokeWidth="11" strokeLinecap="round" className="stroke-accent"
          strokeDasharray={len} initial={{ strokeDashoffset: len }} animate={{ strokeDashoffset: len * (1 - v / 100) }} transition={{ duration: 0.8 }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold">{v}%</span><span className="text-xs text-muted">{label}</span>
      </div>
    </div>
  );
}

export function Chips({ options, value, onChange, multi = false, label }: { options: string[]; value: string | string[]; onChange: (v: any) => void; multi?: boolean; label: string }) {
  const selected = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button type="button" key={o} aria-pressed={selected(o)} className={`chip ${selected(o) ? 'chip-on' : ''}`}
            onClick={() => onChange(multi ? (selected(o) ? (value as string[]).filter((x) => x !== o) : [...(value as string[]), o]) : o)}>{o}</button>
        ))}
      </div>
    </fieldset>
  );
}

export const Field = ({ label, error, children }: { label: string; error?: string; children: ReactNode }) => (
  <label className="block text-sm font-semibold">
    <span className="mb-1.5 block">{label}</span>{children}
    {error && <span className="mt-1 block text-xs font-medium text-red-500">{error}</span>}
  </label>
);
