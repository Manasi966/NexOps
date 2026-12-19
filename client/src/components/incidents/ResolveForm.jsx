import { useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { FormError, TextArea } from '../common/FormFields';

export default function ResolveForm({ incident, onSaved, onCancel }) {
  const [notes, setNotes] = useState(incident.resolutionNotes || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await api.patch(`/incidents/${incident._id}`, { status: 'Resolved', resolutionNotes: notes }); onSaved('Incident resolved'); }
    catch (err) { setError(getErrorMessage(err)); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormError message={error} />
      <TextArea label="Resolution notes" required placeholder="What fixed it?" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Resolve incident'}</button>
      </div>
    </form>
  );
}
