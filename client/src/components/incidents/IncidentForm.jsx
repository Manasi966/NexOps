import { useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { INCIDENT_CATEGORIES, INCIDENT_STATUSES, PRIORITIES, SEVERITIES } from '../../utils/constants';
import { FormError, SelectInput, TextArea, TextInput } from '../common/FormFields';

/** Create (no `incident`) or edit an incident, including assignee, related resource, severity, priority and status. */
export default function IncidentForm({ incident, onSaved, onCancel }) {
  const editing = !!incident;
  const [form, setForm] = useState({
    title: incident?.title || '', description: incident?.description || '', category: incident?.category || 'Other',
    severity: incident?.severity || 'Medium', priority: incident?.priority || '', status: incident?.status || 'Open',
    assignedTo: incident?.assignedTo?._id || '', relatedResource: incident?.relatedResource?._id || '', resolutionNotes: incident?.resolutionNotes || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const engineers = useFetch('/users/assignable');
  const resources = useFetch('/resources', { limit: 100 });
  const closing = ['Resolved', 'Closed'].includes(form.status);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const payload = { ...form, assignedTo: form.assignedTo || null, relatedResource: form.relatedResource || null };
    if (!payload.priority) delete payload.priority; // server derives it from severity
    try {
      if (editing) await api.patch(`/incidents/${incident._id}`, payload);
      else {
        if (!payload.assignedTo) delete payload.assignedTo;
        if (!payload.relatedResource) delete payload.relatedResource;
        await api.post('/incidents', payload);
      }
      onSaved(editing ? 'Incident updated' : 'Incident created');
    } catch (err) { setError(getErrorMessage(err)); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormError message={error} />
      <TextInput label="Title" required minLength={3} value={form.title} onChange={set('title')} />
      <TextArea label="Description" required value={form.description} onChange={set('description')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput label="Category" options={INCIDENT_CATEGORIES} value={form.category} onChange={set('category')} />
        <SelectInput label="Severity" options={SEVERITIES} value={form.severity} onChange={set('severity')} />
        <SelectInput label="Priority" placeholder="Auto from severity" options={PRIORITIES} value={form.priority} onChange={set('priority')} />
        <SelectInput label="Status" options={INCIDENT_STATUSES} value={form.status} onChange={set('status')} />
        <SelectInput label="Assigned engineer" placeholder="Unassigned" options={(engineers.data || []).map((u) => ({ value: u._id, label: `${u.name} (${u.role})` }))} value={form.assignedTo} onChange={set('assignedTo')} />
        <SelectInput label="Related resource" placeholder="None" options={(resources.data || []).map((r) => ({ value: r._id, label: r.name }))} value={form.relatedResource} onChange={set('relatedResource')} />
      </div>
      <TextArea label={closing ? 'Resolution notes (required)' : 'Resolution notes'} required={closing} value={form.resolutionNotes} onChange={set('resolutionNotes')} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create incident'}</button>
      </div>
    </form>
  );
}
