import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import AuthShell from '../components/common/AuthShell';
import { FormError, SelectInput, TextInput } from '../components/common/FormFields';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await register(form); navigate('/', { replace: true }); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Admin accounts are assigned by an existing admin." footer={<>Already registered? <Link className="font-medium text-brand-600" to="/login">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />
        <TextInput label="Full name" required value={form.name} onChange={set('name')} />
        <TextInput label="Email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
        <TextInput label="Password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters" value={form.password} onChange={set('password')} />
        <SelectInput label="Role" options={[{ value: 'viewer', label: 'Viewer (read-only)' }, { value: 'engineer', label: 'Engineer' }]} value={form.role} onChange={set('role')} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
