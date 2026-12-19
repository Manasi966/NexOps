import { useNavigate } from 'react-router-dom';
import { Server, Play, Square, Rocket, XCircle, AlertOctagon, Flame, CheckCircle2, HeartPulse } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';
import StatCard from '../components/dashboard/StatCard';
import ChartCard from '../components/dashboard/ChartCard';
import { formatDate, formatDay } from '../utils/format';

const SEVERITY_COLORS = { Critical: '#dc2626', High: '#f97316', Medium: '#f59e0b', Low: '#94a3b8' };

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const summary = useFetch('/dashboard/summary');
  const analytics = useFetch('/dashboard/analytics');

  if (summary.loading || analytics.loading) return <Loader />;
  const error = summary.error || analytics.error;
  if (error) return <ErrorState message={error} onRetry={() => { summary.reload(); analytics.reload(); }} />;

  const s = summary.data;
  const a = analytics.data;
  const health = s.infrastructureHealth;

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(' ')[0]}`} subtitle="Live counts from your NexOps database." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total resources" value={s.totalResources} icon={Server} onClick={() => navigate('/resources')} />
        <StatCard label="Running" value={s.runningResources} icon={Play} tone="green" onClick={() => navigate('/resources?status=Running')} />
        <StatCard label="Stopped" value={s.stoppedResources} icon={Square} tone="slate" onClick={() => navigate('/resources?status=Stopped')} />
        <StatCard label="Infrastructure health" value={health === null ? 'N/A' : `${health}%`} icon={HeartPulse} tone={health === null || health >= 80 ? 'green' : 'amber'} onClick={() => navigate('/monitoring')} />
        <StatCard label="Active deployments" value={s.activeDeployments} icon={Rocket} onClick={() => navigate('/deployments')} />
        <StatCard label="Failed deployments" value={s.failedDeployments} icon={XCircle} tone="red" onClick={() => navigate('/deployments?status=Failed')} />
        <StatCard label="Open incidents" value={s.openIncidents} icon={AlertOctagon} tone="amber" onClick={() => navigate('/incidents')} />
        <StatCard label="Critical incidents" value={s.criticalIncidents} icon={Flame} tone="red" onClick={() => navigate('/incidents?severity=Critical')} />
      </div>
      <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><CheckCircle2 size={14} /> {s.resolvedIncidents} incidents resolved or closed.</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title="CPU and memory by resource type" note="Average of the usage values stored on each resource.">
          {a.usageByType.length === 0 ? <EmptyState title="No resources yet" /> : (
            <ResponsiveContainer>
              <BarChart data={a.usageByType}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="type" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <Tooltip /><Legend />
                <Bar dataKey="avgCpu" name="CPU %" fill="#2f6df6" radius={[3, 3, 0, 0]} />
                <Bar dataKey="avgMemory" name="Memory %" fill="#14b8a6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
        <ChartCard title="Deployment activity, last 7 days">
          <ResponsiveContainer>
            <BarChart data={a.deploymentActivity.map((d) => ({ ...d, day: formatDay(d.date) }))}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip /><Legend />
              <Bar dataKey="successful" name="Successful" stackId="d" fill="#10b981" />
              <Bar dataKey="failed" name="Failed" stackId="d" fill="#dc2626" />
              <Bar dataKey="other" name="Other" stackId="d" fill="#94a3b8" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Incidents by severity">
          {a.incidentsBySeverity.length === 0 ? <EmptyState title="No incidents recorded" /> : (
            <ResponsiveContainer>
              <PieChart>
                <Pie data={a.incidentsBySeverity} dataKey="count" nameKey="severity" innerRadius={50} outerRadius={85} paddingAngle={2}>
                  {a.incidentsBySeverity.map((e) => <Cell key={e.severity} fill={SEVERITY_COLORS[e.severity]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <section className="card">
          <h3 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">Recent incidents</h3>
          {s.recentIncidents.length === 0 ? <EmptyState title="No incidents" hint="Incidents you create will appear here." /> : (
            <ul className="divide-y divide-slate-100">
              {s.recentIncidents.map((i) => (
                <li key={i._id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm">
                  <div className="min-w-0"><p className="truncate font-medium">{i.title}</p><p className="text-xs text-slate-500">{formatDate(i.createdAt)}</p></div>
                  <div className="flex shrink-0 gap-1"><Badge>{i.severity}</Badge><Badge>{i.status}</Badge></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-4">
        <h3 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">Recent activity</h3>
        {s.recentActivities.length === 0 ? <EmptyState title="No activity yet" /> : (
          <ul className="divide-y divide-slate-100">
            {s.recentActivities.map((x) => (
              <li key={x._id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                <span>{x.description}</span><span className="text-xs text-slate-500">{formatDate(x.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
