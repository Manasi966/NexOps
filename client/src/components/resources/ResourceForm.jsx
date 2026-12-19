import { useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { ENVIRONMENTS, PROVIDERS, RESOURCE_STATUSES, RESOURCE_TYPES } from '../../utils/constants';
import { FormError, SelectInput, TextArea, TextInput } from '../common/FormFields';

const EMPTY = { name: '', type: RESOURCE_TYPES[0], provider: PROVIDERS[0], region: '', environment: 'Development', status: 'Running', cpuUsage: 0, memoryUsage: 0, description: '' };

/** Create (no `resource`) or edit (with `resource`) form. Calls onSaved after a successful request. */
export default function ResourceForm({ resource, onSaved, onCancel }) {
  const [form, setForm] = useState(resource ? { ...EMPTY, ...resource } : EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const payload = { name: form.name, type: form.type, provider: form.provider, region: form.region, environment: form.environment, status: form.status, cpuUsage: Number(form.cpuUsage), memoryUsage: Number(form.memoryUsage), description: form.description };
    try {
      if (resource) await api.patch(`/resources/${resource._id}`, payload); else await api.post('/resources', payload);
      onSaved(resource ? 'Resource updated' : 'Resource created');
    } catch (err) { setError(getErrorMessage(err)); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Resource name" required value={form.name} onChange={set('name')} />
        <TextInput label="Region" required placeholder="e.g. ap-south-1" value={form.region} onChange={set('region')} />
        <SelectInput label="Type" options={RESOURCE_TYPES} value={form.type} onChange={set('type')} />
        <SelectInput label="Provider" options={PROVIDERS} value={form.provider} onChange={set('provider')} />
        <SelectInput label="Environment" options={ENVIRONMENTS} value={form.environment} onChange={set('environment')} />
        <SelectInput label="Status" options={RESOURCE_STATUSES} value={form.status} onChange={set('status')} />
        <TextInput label="CPU usage (%)" type="number" min="0" max="100" value={form.cpuUsage} onChange={set('cpuUsage')} />
        <TextInput label="Memory usage (%)" type="number" min="0" max="100" value={form.memoryUsage} onChange={set('memoryUsage')} />
      </div>
      <TextArea label="Description" maxLength={500} value={form.description || ''} onChange={set('description')} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : resource ? 'Save changes' : 'Add resource'}</button>
      </div>
    </form>
  );
}
