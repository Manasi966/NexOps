import useFetch from '../../hooks/useFetch';
import Loader from '../common/Loader';
import ErrorState from '../common/ErrorState';
import Badge from '../common/Badge';
import DetailGrid from '../common/DetailGrid';
import Timeline from '../common/Timeline';
import EmptyState from '../common/EmptyState';
import Recommendations from '../common/Recommendations';
import { formatDate } from '../../utils/format';

export default function DeploymentDetail({ id }) {
  const { data, loading, error, reload } = useFetch(`/deployments/${id}`);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const d = data.deployment;
  const history = d.history || [];
  const latestFailure = [...history].reverse().find((item) => item.status === 'Failed' && item.note);
  return (
    <div className="space-y-5">
      <DetailGrid items={[
        ['Application', d.applicationName], ['Environment', d.environment],
        ['Status', <Badge key="s">{d.status}</Badge>], ['Version', d.version], ['Branch', d.branch],
        ['Deployed', formatDate(d.deployedAt)],
        d.createdAt && ['Created', formatDate(d.createdAt)],
        d.updatedAt && ['Updated', formatDate(d.updatedAt)],
        ['Initiated by', d.initiatedBy?.name],
      ]} />
      {d.description && <p className="text-sm text-slate-600">{d.description}</p>}
      {latestFailure && (
        <section aria-label="Failure details" className="rounded-md border border-red-200 bg-red-50 px-3 py-2">
          <h3 className="text-sm font-semibold text-red-800">Latest failure note</h3>
          <p className="mt-1 text-sm text-red-700">{latestFailure.note}</p>
        </section>
      )}
      <section>
        <h3 className="mb-3 text-sm font-semibold">Deployment history</h3>
        {history.length ? (
          <Timeline items={history.map((h) => ({ label: `${h.status}${h.note ? ` - ${h.note}` : ''}`, at: h.changedAt, by: h.changedBy?.name }))} />
        ) : <EmptyState title="No deployment history recorded" />}
      </section>
      <Recommendations items={data.recommendations} />
    </div>
  );
}
