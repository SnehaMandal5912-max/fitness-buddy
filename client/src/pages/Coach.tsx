import { motion } from 'framer-motion';
import { Bot, Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ErrorBox, PageHeader, Skeleton } from '../components/ui';
import { useData } from '../hooks/useData';
import { useToast } from '../hooks/useToast';
import { api } from '../services/api';
import type { ChatMessage, Status } from '../types';

const SUGGESTIONS = ['How can I lose weight at home?', 'Give me a 20-minute beginner workout.', 'What should I eat before exercising?', 'How can I build muscle without gym equipment?', 'I feel unmotivated today. Help me.', 'Suggest a healthy Indian breakfast.', 'How much water should I drink?'];

/** Minimal safe formatting: bullets and **bold**, rendered as React nodes (no HTML injection). */
function Rich({ text }: { text: string }) {
  const bold = (s: string) => s.split('**').map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p));
  return <>{text.split('\n').map((line, i) => {
    const bullet = line.match(/^\s*[-*•]\s+(.*)/);
    const clean = line.replace(/^#{1,4}\s*/, '');
    return bullet ? <div key={i} className="flex gap-2"><span>•</span><span>{bold(bullet[1])}</span></div> : <p key={i} className="min-h-2">{bold(clean)}</p>;
  })}</>;
}
const time = (iso: string) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Coach() {
  const { data, setData, error, reload } = useData<{ messages: ChatMessage[] }>('/chat');
  const status = useData<Status>('/status').data;
  const toast = useToast();
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<{ question: string; reply: string; at: string } | null>(null);
  const [failed, setFailed] = useState<{ question: string; error: string } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const messages = data?.messages ?? [];
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [messages.length, pending?.reply, failed]);

  async function send(question: string) {
    question = question.trim();
    if (!question || pending) return;
    setInput(''); setFailed(null);
    const at = new Date().toISOString();
    setPending({ question, reply: '', at });
    try {
      const saved: ChatMessage = await api.chat(question, (t) => setPending((p) => p && { ...p, reply: p.reply + t }));
      setData((d) => ({ messages: [...(d?.messages ?? []), { id: 'u' + saved.id, role: 'user', content: question, createdAt: at }, saved] }));
    } catch (e: any) { setFailed({ question, error: e.message }); }
    setPending(null);
  }
  async function clear() {
    if (!confirm) { setConfirm(true); setTimeout(() => setConfirm(false), 4000); return; }
    try { await api.del('/chat'); setData({ messages: [] }); setFailed(null); toast('Chat cleared.'); } catch (e: any) { toast(e.message, 'error'); }
    setConfirm(false);
  }

  const bubble = (role: string, content: string, at: string, key: string, source?: string) => (
    <motion.div key={key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[88%] rounded-3xl px-4 py-3 text-sm leading-relaxed break-words sm:max-w-[75%] ${role === 'user' ? 'rounded-br-md bg-accent text-accent-ink' : 'rounded-bl-md bg-surface2'}`}>
        <Rich text={content} />
        <p className="mt-1.5 text-[11px] opacity-70">{time(at)}{source === 'demo' && ' · demo reply, not AI'}</p>
      </div>
    </motion.div>
  );

  return (
    <div className="flex h-[calc(100dvh-8.5rem)] min-h-[480px] flex-col">
      <PageHeader title="FitBuddy AI" text={status?.aiMode === 'granite' ? `Powered by IBM Granite (${status.model})` : 'Your friendly fitness coach'}>
        {messages.length > 0 && <button className="btn-ghost" onClick={clear}><Trash2 className="size-4" />{confirm ? 'Click again to confirm' : 'Clear chat'}</button>}
      </PageHeader>
      {status?.aiMode === 'demo' && <p className="mb-3 rounded-2xl border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm"><strong>Demo mode.</strong> These are scripted sample replies, not AI. Add IBM watsonx.ai credentials (see README) to chat with IBM Granite.</p>}
      {error && <ErrorBox message={error} onRetry={reload} />}
      <div ref={box} className="card min-h-0 flex-1 space-y-3 overflow-y-auto" aria-live="polite">
        {!data && !error && <><Skeleton className="h-16 w-2/3" /><Skeleton className="ml-auto h-12 w-1/2" /></>}
        {data && !messages.length && !pending && !failed && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <Bot className="size-12 text-accent" /><h2 className="text-xl font-semibold">Hi, I'm FitBuddy.</h2>
            <p className="max-w-sm text-sm text-muted">Ask about workouts, food, water, sleep or motivation. Pick a question below to start.</p>
          </div>
        )}
        {messages.map((m) => bubble(m.role, m.content, m.createdAt, m.id, m.source))}
        {pending && bubble('user', pending.question, pending.at, 'pq')}
        {pending && (pending.reply ? bubble('assistant', pending.reply, pending.at, 'pr') : (
          <div className="flex w-fit gap-1.5 rounded-3xl bg-surface2 px-4 py-4" role="status" aria-label="FitBuddy is typing">
            {[0, 1, 2].map((i) => <motion.span key={i} className="size-2 rounded-full bg-accent" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}
          </div>
        ))}
        {failed && <ErrorBox message={`${failed.error} (your question: "${failed.question}")`} onRetry={() => send(failed.question)} />}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {SUGGESTIONS.map((s) => <button key={s} className="chip shrink-0 bg-surface" disabled={!!pending} onClick={() => send(s)}>{s}</button>)}
      </div>
      <form className="mt-2 flex gap-2" onSubmit={(e: FormEvent) => { e.preventDefault(); send(input); }}>
        <input className="input !rounded-full" value={input} maxLength={1500} onChange={(e) => setInput(e.target.value)} placeholder="Ask your fitness buddy..." aria-label="Message" />
        <button className="btn-primary" disabled={!input.trim() || !!pending} aria-label="Send"><Send className="size-4" /></button>
      </form>
      <p className="mt-2 text-center text-xs text-muted">General wellness guidance, not medical advice. Nutrition figures are approximate.</p>
    </div>
  );
}
