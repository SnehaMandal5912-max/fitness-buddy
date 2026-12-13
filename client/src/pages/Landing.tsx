import { motion } from 'framer-motion';
import { Activity, Apple, ArrowRight, Bot, CheckSquare, Droplets, Dumbbell, Flame, LineChart, Mail, MapPin, Menu, ShieldCheck, Sparkles, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../assets/Logo';
import { Ring, ThemeToggle } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { site } from '../siteConfig';

const features = [
  [Bot, 'FitBuddy AI coach', 'Chat about workouts, food and motivation, powered by IBM Granite.'],
  [Dumbbell, 'Workout planner', 'Routines matched to your level, time and equipment, with a built-in timer.'],
  [Apple, 'Nutrition ideas', 'Affordable Indian meals that respect your diet and allergies.'],
  [CheckSquare, 'Habit tracker', 'Daily check-ins, streaks and a weekly completion chart.'],
  [LineChart, 'Progress insights', 'Strength, stamina, energy and weight, all in one place.'],
  [Sparkles, 'Daily challenge', 'A small new goal and a fresh dose of motivation each day.'],
] as const;
const steps = [['Create your profile', 'Share your goal, level, time and food preferences.'], ['Get your plan', 'Receive a workout and meals built around you.'], ['Stay consistent', 'Track habits, watch progress and ask your coach anything.']];
const why = [[Wallet, 'Home friendly and affordable', 'No gym needed. Everyday ingredients.'], [ShieldCheck, 'Responsible by design', 'No diagnoses, no crash diets, and clear about estimates.'], [Activity, 'More than the scale', 'Celebrate strength, stamina, sleep and consistency.']] as const;
const testimonials = [['Priya S.', 'College student', 'Twenty-minute routines finally fit between my classes.'], ['Arjun M.', 'Software developer', 'The habit streak gets me to stretch after long desk days.'], ['Meera K.', 'Teacher', 'Meal ideas use things I already have at home.']];

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } };

function Preview() {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="card !p-5 sm:!p-6" aria-label="Dashboard preview with example numbers">
      <div className="flex items-center justify-between"><div><p className="text-xs text-muted">Example dashboard</p><p className="font-display text-xl font-semibold">Good Morning, Asha!</p></div><span className="rounded-full bg-surface2 px-3 py-1 text-xs font-semibold text-accent">5 day streak</span></div>
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <Ring value={72} size={130} label="today" />
        <div className="grid flex-1 grid-cols-2 gap-2">
          {[[Droplets, '6 / 8', 'glasses'], [Activity, '5,240', 'steps'], [Flame, '24', 'active min'], [Dumbbell, '1', 'workout']].map(([I, v, k]: any) => (
            <div key={k} className="rounded-2xl bg-surface2 p-3"><I className="size-4 text-accent" /><p className="mt-1 font-semibold">{v}</p><p className="text-xs text-muted">{k}</p></div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex h-24 items-end gap-2">
        {[40, 65, 30, 80, 55, 95, 70].map((h, i) => <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.4 + i * 0.06 }} className="flex-1 rounded-t-lg bg-accent/80" />)}
      </div>
    </motion.div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const start = user ? '/app' : '/signup';
  const links = (
    <>
      {[['Home', '#home'], ['Features', '#features'], ['About', '#about']].map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)} className="text-sm font-medium text-muted hover:text-accent">{l}</a>)}
      <Link to={user ? '/app' : '/login'} className="text-sm font-medium text-muted hover:text-accent">{user ? 'Dashboard' : 'Login'}</Link>
    </>
  );
  return (
    <div id="home">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link to="/"><Logo /></Link>
          <nav className="ml-auto hidden items-center gap-7 md:flex">{links}</nav>
          <div className="ml-auto flex gap-2 md:ml-0">
            <ThemeToggle />
            <button className="icon-btn md:!hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X className="size-4" /> : <Menu className="size-4" />}</button>
          </div>
        </div>
        {open && <nav className="flex flex-col gap-4 border-t border-line px-6 py-4 md:hidden">{links}</nav>}
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-4 text-sm font-semibold text-accent">Your Goals. Your Journey. Your Buddy.</p>
            <h1 className="text-4xl leading-[1.08] font-extrabold sm:text-6xl">Your Personal Fitness Journey Starts Here.</h1>
            <p className="mt-5 max-w-lg text-lg text-muted">Smarter workouts, healthier meals, and daily motivation — all with your AI Fitness Buddy.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={start} className="btn-primary !px-7 !py-3">Get Started<ArrowRight className="size-4" /></Link>
              <a href="#features" className="btn-ghost !px-7 !py-3">Explore Features</a>
            </div>
          </motion.div>
          <Preview />
        </section>

        <section id="features" className="py-14">
          <h2 className="mb-8 text-3xl font-bold">Everything your routine needs</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([Icon, title, text]) => (
              <motion.div key={title} {...reveal}><Link to={start} className="card card-hover block h-full"><Icon className="size-7 text-accent" /><h3 className="mt-4 text-lg font-semibold">{title}</h3><p className="mt-1 text-sm text-muted">{text}</p></Link></motion.div>
            ))}
          </div>
        </section>

        <section className="py-14">
          <h2 className="mb-8 text-3xl font-bold">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(([t, d], i) => <motion.li {...reveal} key={t} className="card"><span className="font-display text-4xl font-extrabold text-accent">{i + 1}</span><h3 className="mt-3 text-lg font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></motion.li>)}
          </ol>
        </section>

        <section id="about" className="py-14">
          <h2 className="text-3xl font-bold">Why choose Fitness Buddy</h2>
          <p className="mt-2 mb-8 max-w-2xl text-muted">A friendly coach available around the clock, built to help you keep healthy habits going. It offers general wellness guidance and does not replace a doctor.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {why.map(([Icon, t, d]) => <motion.div {...reveal} key={t} className="flex gap-4"><Icon className="size-7 shrink-0 text-accent" /><div><h3 className="font-semibold">{t}</h3><p className="text-sm text-muted">{d}</p></div></motion.div>)}
          </div>
        </section>

        <section className="py-14">
          <h2 className="text-3xl font-bold">What users might say</h2>
          <p className="mt-2 mb-8 text-sm text-muted">Sample testimonials, written for demonstration. These are not real users.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map(([n, r, q]) => <motion.figure {...reveal} key={n} className="card"><span className="rounded-full bg-surface2 px-2.5 py-1 text-xs font-semibold text-muted">Sample</span><blockquote className="mt-3">“{q}”</blockquote><figcaption className="mt-3 text-sm text-muted">{n}, {r}</figcaption></motion.figure>)}
          </div>
        </section>

        <section className="card my-10 !bg-surface2 !p-10 text-center">
          <h2 className="text-3xl font-bold">Ready for day one?</h2>
          <Link to={start} className="btn-primary mt-5 !px-8 !py-3">Get Started</Link>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm sm:grid-cols-3">
          <div><Logo /><p className="mt-2 text-muted">Your Goals. Your Journey. Your Buddy.</p></div>
          <div><h3 className="mb-2 font-semibold">Contact</h3><a className="flex items-center gap-2 text-muted hover:text-accent" href={`mailto:${site.email}`}><Mail className="size-4" />{site.email}</a><p className="mt-1 flex items-center gap-2 text-muted"><MapPin className="size-4" />{site.location}</p></div>
          <div><h3 className="mb-2 font-semibold">Follow</h3><div className="flex gap-4">{site.social.map((s) => <a key={s.name} className="text-muted hover:text-accent" href={s.url} target="_blank" rel="noreferrer">{s.name}</a>)}</div></div>
        </div>
      </footer>
    </div>
  );
}
