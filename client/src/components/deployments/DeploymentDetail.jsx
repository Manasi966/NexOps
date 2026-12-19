import useFetch from '../../hooks/useFetch';
import Loader from '../common/Loader';
import ErrorState from '../common/ErrorState';
import Badge from '../common/Badge';
import DetailGrid from '../common/DetailGrid';
import Timeline from '../common/Timeline';
import Recommendations from '../common/Recommendations';
import { formatDate } from '../../utils/format';

export default function DeploymentDetail({ id }) {
  const { data, loading, error, reload } = useFetch(`/deployments/${id}`);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const d = data.deployment;
  return (
    <div className="space-y-5">
      <DetailGrid items={[
        ['Environment', d.environment], ['Status', <Badge key="s">{d.status}</Badge>], ['Version', d.version], ['Branch', d.branch],
        ['Deployed', formatDate(d.deployedAt)], ['Initiated by', d.initiatedBy?.name],
      ]} />
      {d.description && <p className="text-sm text-slate-600">{d.description}</p>}
      <section>
        <h3 className="mb-3 text-sm font-semibold">Deployment timeline</h3>
        <Timeline items={d.history.map((h) => ({ label: `${h.status}${h.note ? ` - ${h.note}` : ''}`, at: h.changedAt, by: h.changedBy?.name }))} />
      </section>
      <Recommendations items={data.recommendations} />
    </div>
  );
}
