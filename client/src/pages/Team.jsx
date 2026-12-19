import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import useListPage from '../hooks/useListPage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/common/PageHeader';
import FilterBar from '../components/common/FilterBar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import Badge from '../components/common/Badge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatDate } from '../utils/format';

const FILTER_KEYS = ['search', 'role'];

export default function Team() {
  const { user: me } = useAuth();
  const toast = useToast();
  const list = useListPage('/users', FILTER_KEYS);
  const [toDelete, setToDelete] = useState(null);

  const update = async (u, changes, message) => {
    try { await api.patch(`/users/${u._id}`, changes); toast.success(message); list.reload(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };
  const remove = async () => {
    try { await api.delete(`/users/${toDelete._id}`); toast.success('User deleted'); list.reload(); }
    catch (err) { toast.error(getErrorMessage(err)); }
    setToDelete(null);
  };

  const columns = [
    { header: 'Name', render: (u) => <span className="font-medium">{u.name}{u._id === me._id && <span className="ml-1 text-xs text-slate-400">(you)</span>}</span> },
    { header: 'Email', render: (u) => u.email },
    { header: 'Role', render: (u) => u._id === me._id ? <Badge>{u.role}</Badge>
      : <select className="input w-auto py-1" aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => update(u, { role: e.target.value }, `${u.name} is now ${e.target.value}`)}>{['admin', 'engineer', 'viewer'].map((r) => <option key={r}>{r}</option>)}</select> },
    { header: 'Status', render: (u) => u._id === me._id ? <Badge tone="green">Active</Badge>
      : <button className="text-sm text-brand-600 hover:underline" onClick={() => update(u, { isActive: !u.isActive }, u.isActive ? 'User deactivated' : 'User activated')}>{u.isActive ? 'Active - deactivate' : 'Inactive - activate'}</button> },
    { header: 'Joined', render: (u) => formatDate(u.createdAt) },
    { header: 'Actions', render: (u) => u._id !== me._id && <button className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-red-600" aria-label={`Delete ${u.name}`} onClick={() => setToDelete(u)}><Trash2 size={16} /></button> },
  ];

  return (
    <>
      <PageHeader title="Team" subtitle="Manage who can access NexOps and what they can do." />
      <div className="card">
        <div className="border-b border-slate-200 p-4"><FilterBar values={list.filters} onChange={list.setFilter} searchPlaceholder="Search by name or email" filters={[{ key: 'role', label: 'All roles', options: ['admin', 'engineer', 'viewer'] }]} /></div>
        <DataTable columns={columns} rows={list.rows} loading={list.loading} error={list.error} onRetry={list.reload} emptyTitle="No users found" />
        <Pagination meta={list.meta} onPage={list.setPage} />
      </div>
      {toDelete && <ConfirmDialog message={`Delete ${toDelete.name} (${toDelete.email})? This cannot be undone.`} onConfirm={remove} onCancel={() => setToDelete(null)} />}
    </>
  );
}
