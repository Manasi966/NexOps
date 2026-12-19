import useFetch from '../../hooks/useFetch';
import Loader from '../common/Loader';
import ErrorState from '../common/ErrorState';
import Badge from '../common/Badge';
import DetailGrid from '../common/DetailGrid';
import Recommendations from '../common/Recommendations';
import { formatDate } from '../../utils/format';

export default function ResourceDetail({ id }) {
  const { data, loading, error, reload } = useFetch(`/resources/${id}`);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const r = data.resource;
  return (
    <div className="space-y-5">
      <DetailGrid items={[
        ['Type', r.type], ['Provider', r.provider], ['Region', r.region], ['Environment', r.environment],
        ['Status', <Badge key="s">{r.status}</Badge>], ['CPU / Memory', `${r.cpuUsage}% / ${r.memoryUsage}%`],
        ['Created by', r.createdBy?.name], ['Created', formatDate(r.createdAt)], ['Last updated', formatDate(r.updatedAt)],
      ]} />
      {r.description && <p className="text-sm text-slate-600">{r.description}</p>}
      <Recommendations items={data.recommendations} />
    </div>
  );
}
