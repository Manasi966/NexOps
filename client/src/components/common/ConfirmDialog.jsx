import { useState } from 'react';
import Modal from './Modal';

/** Confirmation step before destructive actions. onConfirm may be async. */
export default function ConfirmDialog({ title = 'Are you sure?', message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); } };
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="btn-danger" onClick={run} disabled={busy}>{busy ? 'Working...' : confirmLabel}</button>
      </div>
    </Modal>
  );
}
