import { useState } from 'react';
import { Eye, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import useListPage from '../hooks/useListPage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEPLOYMENT_STATUSES, ENVIRONMENTS } from '../utils/constants';
import { formatDate } from '../utils/format';
import PageHeader from '../components/common/PageHeader';
import FilterBar from '../components/common/FilterBar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import DeploymentForm from '../components/deployments/DeploymentForm';
import DeploymentDetail from '../components/deployments/DeploymentDetail';

const FILTER_KEYS = ['search', 'status', 'environment'];

export default function Deployments() {
  const { canWrite, isAdmin } = useAuth();
  const toast = useToast();
  const list = useListPage('/deployments', FILTER_KEYS);
  const [modal, setModal] = useState(null);
  const close = () => setModal(null);
  const saved = (message) => { toast.success(message); close(); list.reload(); };

  const changeStatus = async (d, status) => {
    try { await api.patch(`/deployments/${d._id}`, { status }); toast.success(`${d.applicationName} marked ${status}`); list.reload(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };
  const remove = async () => {
    try { await api.delete(`/deployments/${modal.deployment._id}`); saved('Deployment deleted'); }
    catch (err) { toast.error(getErrorMessage(err)); close(); }
  };

  const columns = [
    { header: 'Application', render: (d) => <button className="font-medium text-brand-600 hover:underline" onClick={() => setModal({ mode: 'view', deployment: d })}>{d.applicationName}</button> },
    { header: 'Environment', render: (d) => d.environment },
    { header: 'Version', render: (d) => d.version },
    { header: 'Branch', render: (d) => d.branch },
    { header: 'Status', render: (d) => canWrite
      ? <select className="input w-auto py-1" aria-label={`Status of ${d.applicationName}`} value={d.status} onChange={(e) => changeStatus(d, e.target.value)}>{DEPLOYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      : <Badge>{d.status}</Badge> },
    { header: 'Deployed', render: (d) => formatDate(d.deployedAt) },
    { header: 'Initiated by', render: (d) => d.initiatedBy?.name || '-' },
    { header: 'Actions', render: (d) => (
      <div className="flex gap-1">
        <button className="rounded p-1.5 text-slate-500 hover:bg-slate-100" aria-label={`View ${d.applicationName}`} onClick={() => setModal({ mode: 'view', deployment: d })}><Eye size={16} /></button>
        {isAdmin && <button className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-red-600" aria-label={`Delete ${d.applicationName}`} onClick={() => setModal({ mode: 'delete', deployment: d })}><Trash2 size={16} /></button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Deployments" subtitle="Track releases and their status history."
        action={canWrite && <button className="btn-primary" onClick={() => setModal({ mode: 'create' })}><Plus size={16} /> New deployment</button>} />
      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <FilterBar values={list.filters} onChange={list.setFilter} searchPlaceholder="Search by application, version or branch"
            filters={[{ key: 'environment', label: 'All environments', options: ENVIRONMENTS }, { key: 'status', label: 'All statuses', options: DEPLOYMENT_STATUSES }]} />
        </div>
        <DataTable columns={columns} rows={list.rows} loading={list.loading} error={list.error} onRetry={list.reload}
          emptyTitle="No deployments found" emptyHint={canWrite ? 'Record a deployment or adjust your filters.' : 'Adjust your filters.'} />
        <Pagination meta={list.meta} onPage={list.setPage} />
      </div>
      {modal?.mode === 'create' && <Modal title="New deployment" onClose={close}><DeploymentForm onSaved={saved} onCancel={close} /></Modal>}
      {modal?.mode === 'view' && <Modal title={`${modal.deployment.applicationName} ${modal.deployment.version}`} onClose={close}><DeploymentDetail id={modal.deployment._id} /></Modal>}
      {modal?.mode === 'delete' && <ConfirmDialog message={`Delete deployment ${modal.deployment.applicationName} ${modal.deployment.version}?`} onConfirm={remove} onCancel={close} />}
    </>
  );
}
