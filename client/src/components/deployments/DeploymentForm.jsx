import { useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { DEPLOYMENT_STATUSES, ENVIRONMENTS } from '../../utils/constants';
import { FormError, SelectInput, TextArea, TextInput } from '../common/FormFields';

export default function DeploymentForm({ onSaved, onCancel }) {
  const [form, setForm] = useState({ applicationName: '', environment: 'Development', version: '', branch: 'main', status: 'Pending', description: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await api.post('/deployments', form); onSaved('Deployment created'); }
    catch (err) { setError(getErrorMessage(err)); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Application name" required value={form.applicationName} onChange={set('applicationName')} />
        <SelectInput label="Environment" options={ENVIRONMENTS} value={form.environment} onChange={set('environment')} />
        <TextInput label="Version" required placeholder="e.g. v1.4.2" value={form.version} onChange={set('version')} />
        <TextInput label="Branch" required value={form.branch} onChange={set('branch')} />
        <SelectInput label="Initial status" options={DEPLOYMENT_STATUSES} value={form.status} onChange={set('status')} />
      </div>
      <TextArea label="Description" maxLength={500} value={form.description} onChange={set('description')} />
      <p className="text-xs text-slate-500">NexOps tracks deployments you record here. It does not run CI/CD pipelines.</p>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Create deployment'}</button>
      </div>
    </form>
  );
}
