/**
 * Original food illustrations (no third-party images). To use a real photo instead, save it as
 * client/public/images/meals/<recipe-id>.jpg and it will replace the drawing automatically.
 */
import { useState } from 'react';

const palettes: Record<string, [string, string, string, string]> = {
  breakfast: ['#f7e3a6', '#e9b949', '#5c9e5a', '#d9663f'],
  lunch: ['#f3ece0', '#b5562f', '#5c9e5a', '#e9b949'],
  snack: ['#dcefd2', '#8cb860', '#d9663f', '#f0d27a'],
  dinner: ['#e8dcc4', '#3f7d4e', '#d98a3f', '#f3ece0'],
};

export function FoodArt({ id, meal, name }: { id: string; meal: string; name: string }) {
  const [photo, setPhoto] = useState(true);
  const [base, a, b, c] = palettes[meal] ?? palettes.lunch;
  let seed = [...name].reduce((s, ch) => s + ch.charCodeAt(0), 7);
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const bits = Array.from({ length: 34 }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * 46;
    return { x: 160 + Math.cos(angle) * dist * 1.05, y: 80 + Math.sin(angle) * dist * 0.92, r: 3 + rand() * 6, fill: [a, a, b, c][i % 4], rot: rand() * 180 };
  });
  if (photo && !id.startsWith('ai-')) return <img src={`/images/meals/${id}.jpg`} alt={name} onError={() => setPhoto(false)} className="h-40 w-full rounded-2xl object-cover" />;
  return (
    <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid meet" className="h-40 w-full rounded-2xl bg-surface2" role="img" aria-label={`Illustration for ${name}`}>
      <ellipse cx="164" cy="90" rx="74" ry="66" fill="#000" opacity=".10" />
      <circle cx="160" cy="80" r="68" fill="#fbfaf7" />
      <circle cx="160" cy="80" r="56" fill={base} />
      {bits.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.r} ry={p.r * 0.68} fill={p.fill} transform={`rotate(${p.rot} ${p.x} ${p.y})`} />)}
      <path d="M252 30v100M246 30v26a6 6 0 0012 0V30" stroke="#8a958f" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M68 130V76c-12-6-12-44 0-46s12 40 0 46" stroke="#8a958f" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
