import useFetch from '../../hooks/useFetch';
import Loader from '../common/Loader';
import ErrorState from '../common/ErrorState';
import Badge from '../common/Badge';
import DetailGrid from '../common/DetailGrid';
import Timeline from '../common/Timeline';
import Recommendations from '../common/Recommendations';
import { formatDate } from '../../utils/format';

export default function IncidentDetail({ id }) {
  const { data, loading, error, reload } = useFetch(`/incidents/${id}`);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const i = data.incident;
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-700">{i.description}</p>
      <DetailGrid items={[
        ['Severity', <Badge key="sv">{i.severity}</Badge>], ['Priority', <Badge key="p">{i.priority}</Badge>],
        ['Status', <Badge key="st">{i.status}</Badge>], ['Category', i.category],
        ['Assigned to', i.assignedTo?.name || 'Unassigned'], ['Related resource', i.relatedResource?.name || 'None'],
        ['Created', formatDate(i.createdAt)], ['Created by', i.createdBy?.name],
        i.resolvedAt && ['Resolved', formatDate(i.resolvedAt)],
      ]} />
      {i.resolutionNotes && <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm"><p className="font-medium text-emerald-800">Resolution notes</p><p className="text-slate-700">{i.resolutionNotes}</p></div>}
      <Recommendations items={data.recommendations} />
      <section>
        <h3 className="mb-3 text-sm font-semibold">Incident history</h3>
        <Timeline items={i.history.map((h) => ({ label: h.action, at: h.at, by: h.by?.name }))} />
      </section>
    </div>
  );
}
