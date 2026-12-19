import useListPage from '../hooks/useListPage';
import PageHeader from '../components/common/PageHeader';
import FilterBar from '../components/common/FilterBar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import { formatDate } from '../utils/format';

const FILTER_KEYS = ['search', 'entityType'];

export default function ActivityLogs() {
  const list = useListPage('/activities', FILTER_KEYS);
  const columns = [
    { header: 'Type', render: (a) => <span className="font-mono text-xs">{a.type}</span> },
    { header: 'Description', render: (a) => a.description },
    { header: 'User', render: (a) => a.user?.name || '-' },
    { header: 'Related entity', render: (a) => a.entityType || '-' },
    { header: 'Time', render: (a) => formatDate(a.createdAt) },
  ];
  return (
    <>
      <PageHeader title="Activity logs" subtitle="Audit trail of changes across NexOps." />
      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <FilterBar values={list.filters} onChange={list.setFilter} searchPlaceholder="Search descriptions"
            filters={[{ key: 'entityType', label: 'All entities', options: ['User', 'Resource', 'Deployment', 'Incident'] }]} />
        </div>
        <DataTable columns={columns} rows={list.rows} loading={list.loading} error={list.error} onRetry={list.reload} emptyTitle="No activity recorded" />
        <Pagination meta={list.meta} onPage={list.setPage} />
      </div>
    </>
  );
}
