import { useState } from 'react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import useListPage from '../hooks/useListPage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ENVIRONMENTS, PROVIDERS, RESOURCE_STATUSES, RESOURCE_TYPES } from '../utils/constants';
import PageHeader from '../components/common/PageHeader';
import FilterBar from '../components/common/FilterBar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ResourceForm from '../components/resources/ResourceForm';
import ResourceDetail from '../components/resources/ResourceDetail';

const FILTER_KEYS = ['search', 'provider', 'type', 'status', 'environment'];

export default function Resources() {
  const { canWrite, isAdmin } = useAuth();
  const toast = useToast();
  const list = useListPage('/resources', FILTER_KEYS);
  const [modal, setModal] = useState(null); // { mode: 'create'|'edit'|'view'|'delete', resource? }
  const close = () => setModal(null);

  const saved = (message) => { toast.success(message); close(); list.reload(); };
  const remove = async () => {
    try { await api.delete(`/resources/${modal.resource._id}`); saved('Resource deleted'); }
    catch (err) { toast.error(getErrorMessage(err)); close(); }
  };

  const iconBtn = 'rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800';
  const columns = [
    { header: 'Name', render: (r) => <button className="font-medium text-brand-600 hover:underline" onClick={() => setModal({ mode: 'view', resource: r })}>{r.name}</button> },
    { header: 'Type', render: (r) => r.type },
    { header: 'Provider', render: (r) => r.provider },
    { header: 'Environment', render: (r) => r.environment },
    { header: 'Region', render: (r) => r.region },
    { header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { header: 'CPU / Mem', render: (r) => `${r.cpuUsage}% / ${r.memoryUsage}%` },
    { header: 'Actions', render: (r) => (
      <div className="flex gap-1">
        <button className={iconBtn} aria-label={`View ${r.name}`} onClick={() => setModal({ mode: 'view', resource: r })}><Eye size={16} /></button>
        {canWrite && <button className={iconBtn} aria-label={`Edit ${r.name}`} onClick={() => setModal({ mode: 'edit', resource: r })}><Pencil size={16} /></button>}
        {isAdmin && <button className={`${iconBtn} hover:text-red-600`} aria-label={`Delete ${r.name}`} onClick={() => setModal({ mode: 'delete', resource: r })}><Trash2 size={16} /></button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Cloud resources" subtitle="Inventory of your infrastructure across providers."
        action={canWrite && <button className="btn-primary" onClick={() => setModal({ mode: 'create' })}><Plus size={16} /> Add resource</button>} />
      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <FilterBar values={list.filters} onChange={list.setFilter} searchPlaceholder="Search by name, region or description"
            filters={[{ key: 'provider', label: 'All providers', options: PROVIDERS }, { key: 'type', label: 'All types', options: RESOURCE_TYPES }, { key: 'environment', label: 'All environments', options: ENVIRONMENTS }, { key: 'status', label: 'All statuses', options: RESOURCE_STATUSES }]} />
        </div>
        <DataTable columns={columns} rows={list.rows} loading={list.loading} error={list.error} onRetry={list.reload}
          emptyTitle="No resources found" emptyHint={canWrite ? 'Add a resource or adjust your filters.' : 'Adjust your filters or ask an engineer to add resources.'} />
        <Pagination meta={list.meta} onPage={list.setPage} />
      </div>

      {(modal?.mode === 'create' || modal?.mode === 'edit') && (
        <Modal title={modal.mode === 'create' ? 'Add resource' : `Edit ${modal.resource.name}`} onClose={close}>
          <ResourceForm resource={modal.resource} onSaved={saved} onCancel={close} />
        </Modal>
      )}
      {modal?.mode === 'view' && <Modal title={modal.resource.name} onClose={close}><ResourceDetail id={modal.resource._id} /></Modal>}
      {modal?.mode === 'delete' && <ConfirmDialog message={`Delete "${modal.resource.name}"? This cannot be undone.`} onConfirm={remove} onCancel={close} />}
    </>
  );
}
