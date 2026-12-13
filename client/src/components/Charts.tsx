import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const axis = { tick: { fill: 'var(--muted)', fontSize: 12 }, axisLine: false, tickLine: false };
const tip = { contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 14, color: 'var(--ink)' }, cursor: { fill: 'var(--surface2)' } };

export function Chart({ data, dataKey, name, type = 'bar', height = 220, domain }: { data: any[]; dataKey: string; name: string; type?: 'bar' | 'area'; height?: number; domain?: any }) {
  const common = (
    <>
      <CartesianGrid stroke="var(--line)" vertical={false} />
      <XAxis dataKey="label" {...axis} />
      <YAxis {...axis} width={40} domain={domain} allowDecimals={false} />
      <Tooltip {...tip} />
    </>
  );
  return (
    <ResponsiveContainer width="100%" height={height}>
      {type === 'bar' ? (
        <BarChart data={data}>{common}<Bar dataKey={dataKey} name={name} fill="var(--accent)" radius={[8, 8, 0, 0]} maxBarSize={34} /></BarChart>
      ) : (
        <AreaChart data={data}>{common}<Area type="monotone" dataKey={dataKey} name={name} stroke="var(--accent)" strokeWidth={3} fill="var(--accent)" fillOpacity={0.14} dot={{ r: 3 }} /></AreaChart>
      )}
    </ResponsiveContainer>
  );
}
