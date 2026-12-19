import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import useListPage from '../hooks/useListPage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INCIDENT_CATEGORIES, INCIDENT_STATUSES, PRIORITIES, SEVERITIES } from '../utils/constants';
import { formatDate } from '../utils/format';
import PageHeader from '../components/common/PageHeader';
import FilterBar from '../components/common/FilterBar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import IncidentForm from '../components/incidents/IncidentForm';
import IncidentDetail from '../components/incidents/IncidentDetail';
import ResolveForm from '../components/incidents/ResolveForm';

const FILTER_KEYS = ['search', 'severity', 'status', 'priority', 'category', 'assignee'];

export default function Incidents() {
  const { canWrite, isAdmin } = useAuth();
  const toast = useToast();
  const list = useListPage('/incidents', FILTER_KEYS);
  const [modal, setModal] = useState(null);
  const [assignee, setAssignee] = useState(list.filters.assignee || '');
  useEffect(() => { setAssignee(list.filters.assignee || ''); }, [list.filters.assignee]);
  useEffect(() => {
    if (assignee === (list.filters.assignee || '')) return undefined;
    const timer = setTimeout(() => list.setFilter('assignee', assignee), 350);
    return () => clearTimeout(timer);
  }, [assignee, list.filters.assignee]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => setModal(null);
  const clearFilters = () => {
    setAssignee('');
    FILTER_KEYS.forEach((key) => list.setFilter(key, ''));
  };
  const hasFilters = FILTER_KEYS.some((key) => Boolean(list.filters[key])) || Boolean(assignee);
  const saved = (message) => { toast.success(message); close(); list.reload(); };
  const remove = async () => {
    try { await api.delete(`/incidents/${modal.incident._id}`); saved('Incident deleted'); }
    catch (err) { toast.error(getErrorMessage(err)); close(); }
  };

  const btn = 'rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800';
  const columns = [
    { header: 'Incident', render: (i) => <button className="max-w-xs truncate text-left font-medium text-brand-600 hover:underline" onClick={() => setModal({ mode: 'view', incident: i })}>{i.title}</button> },
    { header: 'Severity', render: (i) => <Badge>{i.severity}</Badge> },
    { header: 'Priority', render: (i) => <Badge>{i.priority}</Badge> },
    { header: 'Status', render: (i) => <Badge>{i.status}</Badge> },
    { header: 'Assigned to', render: (i) => i.assignedTo?.name || <span className="text-slate-400">Unassigned</span> },
    { header: 'Resource', render: (i) => i.relatedResource?.name || '-' },
    { header: 'Created', render: (i) => formatDate(i.createdAt) },
    { header: 'Actions', render: (i) => (
      <div className="flex gap-1">
        <button className={btn} aria-label={`View ${i.title}`} onClick={() => setModal({ mode: 'view', incident: i })}><Eye size={16} /></button>
        {canWrite && <button className={btn} aria-label={`Edit ${i.title}`} onClick={() => setModal({ mode: 'edit', incident: i })}><Pencil size={16} /></button>}
        {canWrite && !['Resolved', 'Closed'].includes(i.status) && <button className={`${btn} hover:text-emerald-600`} aria-label={`Resolve ${i.title}`} onClick={() => setModal({ mode: 'resolve', incident: i })}><CheckCircle2 size={16} /></button>}
        {isAdmin && <button className={`${btn} hover:text-red-600`} aria-label={`Delete ${i.title}`} onClick={() => setModal({ mode: 'delete', incident: i })}><Trash2 size={16} /></button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Incidents" subtitle="Triage, assign and resolve operational issues."
        action={canWrite && <button className="btn-primary" onClick={() => setModal({ mode: 'create' })}><Plus size={16} /> New incident</button>} />
      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <FilterBar values={list.filters} onChange={list.setFilter} searchPlaceholder="Search by title or description"
            filters={[
              { key: 'severity', label: 'All severities', options: SEVERITIES },
              { key: 'status', label: 'All statuses', options: INCIDENT_STATUSES },
              { key: 'priority', label: 'All priorities', options: PRIORITIES },
              { key: 'category', label: 'All categories', options: INCIDENT_CATEGORIES },
            ]} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input className="input w-full sm:max-w-xs" aria-label="Filter by assignee name"
              placeholder="Filter by assignee name" value={assignee} onChange={(e) => setAssignee(e.target.value)} />
            <button type="button" className="btn-secondary" onClick={clearFilters} disabled={!hasFilters}>Clear filters</button>
          </div>
        </div>
        <DataTable columns={columns} rows={list.rows} loading={list.loading} error={list.error} onRetry={list.reload}
          emptyTitle="No incidents found" emptyHint="Nothing matches these filters. That may be good news." />
        <Pagination meta={list.meta} onPage={list.setPage} />
      </div>
      {(modal?.mode === 'create' || modal?.mode === 'edit') && (
        <Modal wide title={modal.mode === 'create' ? 'New incident' : 'Edit incident'} onClose={close}><IncidentForm incident={modal.incident} onSaved={saved} onCancel={close} /></Modal>
      )}
      {modal?.mode === 'view' && <Modal wide title={modal.incident.title} onClose={close}><IncidentDetail id={modal.incident._id} /></Modal>}
      {modal?.mode === 'resolve' && <Modal title="Resolve incident" onClose={close}><ResolveForm incident={modal.incident} onSaved={saved} onCancel={close} /></Modal>}
      {modal?.mode === 'delete' && <ConfirmDialog message={`Delete incident "${modal.incident.title}"?`} onConfirm={remove} onCancel={close} />}
    </>
  );
}
