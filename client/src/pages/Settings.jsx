import { useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';
import { FormError, TextInput } from '../components/common/FormFields';
import DetailGrid from '../components/common/DetailGrid';

const PERMISSIONS = {
  admin: 'Full access: manage users, resources, deployments, incidents and view activity logs.',
  engineer: 'Create and update resources, deployments and incidents. Cannot delete or manage users.',
  viewer: 'Read-only access to dashboards, resources, deployments, incidents and monitoring.',
};

export default function Settings() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (changes, message) => {
    setBusy(true); setError('');
    try {
      const res = await api.patch(`/users/${user._id}`, changes);
      setUser(res.data.data); setPassword(''); toast.success(message);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Your profile and account security." />
      <div className="grid max-w-3xl gap-4">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Profile</h2>
          <DetailGrid items={[['Email', user.email], ['Role', <Badge key="r">{user.role}</Badge>]]} />
          <p className="mt-3 text-sm text-slate-600">{PERMISSIONS[user.role]}</p>
        </section>
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold">Account</h2>
          <FormError message={error} />
          <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); save({ name }, 'Name updated'); }}>
            <div className="min-w-[220px] flex-1"><TextInput label="Display name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></div>
            <button className="btn-primary" disabled={busy || name === user.name}>Save name</button>
          </form>
          <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); save({ password }, 'Password changed'); }}>
            <div className="min-w-[220px] flex-1"><TextInput label="New password" type="password" minLength={8} autoComplete="new-password" hint="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <button className="btn-primary" disabled={busy || password.length < 8}>Change password</button>
          </form>
        </section>
      </div>
    </>
  );
}
