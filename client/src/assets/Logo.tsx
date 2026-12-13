/** Original mark: a running figure with a heartbeat line. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src="/favicon.svg" alt={compact ? 'Fitness Buddy' : ''} className="size-9" />
      {!compact && <span className="font-display text-xl font-bold tracking-tight">Fitness<span className="text-accent"> Buddy</span></span>}
    </span>
  );
}
