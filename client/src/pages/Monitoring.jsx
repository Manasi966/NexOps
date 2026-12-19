import { Info, RefreshCw } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useFetch from '../hooks/useFetch';
import Loader from '../components/common/Loader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';
import Recommendations from '../components/common/Recommendations';
import { formatHour } from '../utils/format';

const SUMMARY = [['healthy', 'Healthy', 'text-emerald-600'], ['warning', 'Warning', 'text-amber-600'], ['critical', 'Critical', 'text-red-600'], ['down', 'Down', 'text-slate-500']];

export default function Monitoring() {
  const { data, loading, error, reload } = useFetch('/monitoring');
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { summary, resources, notice } = data;

  return (
    <>
      <PageHeader title="Infrastructure monitoring" subtitle="Health derived from each resource's status and usage."
        action={<button className="btn-secondary" onClick={reload}><RefreshCw size={16} /> Refresh</button>} />
      <div className="mb-4 flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800" role="note">
        <Info size={16} className="mt-0.5 shrink-0" /><span><strong>Simulated metrics.</strong> {notice}</span>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-6">
        {SUMMARY.map(([key, label, color]) => (
          <div key={key} className="card p-4"><p className={`text-2xl font-semibold ${color}`}>{summary[key]}</p><p className="text-sm text-slate-500">{label}</p></div>
        ))}
        <div className="card p-4"><p className="text-2xl font-semibold">{summary.avgCpu}%</p><p className="text-sm text-slate-500">Avg CPU</p></div>
        <div className="card p-4"><p className="text-2xl font-semibold">{summary.avgMemory}%</p><p className="text-sm text-slate-500">Avg memory</p></div>
      </div>

      {resources.length === 0 ? <div className="card"><EmptyState title="No resources to monitor" hint="Add cloud resources and they will appear here." /></div> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {resources.map((r) => (
            <section key={r._id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div><h3 className="font-semibold">{r.name}</h3><p className="text-xs text-slate-500">{r.type} on {r.provider} ({r.environment})</p></div>
                <Badge>{r.health}</Badge>
              </div>
              <p className="mt-2 text-xs text-slate-500">CPU {r.cpuUsage}% | Memory {r.memoryUsage}% | Availability {r.availability}% (simulated)</p>
              <div className="mt-2 h-36">
                <ResponsiveContainer>
                  <LineChart data={r.history.map((h) => ({ ...h, t: formatHour(h.time) }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="t" tick={{ fontSize: 10 }} interval={2} /><YAxis domain={[0, 100]} tick={{ fontSize: 10 }} width={28} />
                    <Tooltip />
                    <Line type="monotone" dataKey="cpu" name="CPU %" stroke="#2f6df6" dot={false} strokeWidth={2} />
                    <Line type="monotone" dataKey="memory" name="Memory %" stroke="#14b8a6" dot={false} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {r.recommendations.length > 0 && <div className="mt-3"><Recommendations items={r.recommendations} /></div>}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
