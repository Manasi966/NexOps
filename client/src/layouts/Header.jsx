import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import Badge from '../components/common/Badge';

export default function Header({ onMenu }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { data } = useFetch('/dashboard/summary');
  const critical = data?.criticalIncidents || 0;

  // Global search jumps to the resources list with the query applied.
  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/resources?search=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-8">
      <button className="rounded p-1.5 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <form onSubmit={submit} className="relative max-w-md flex-1">
        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input className="input pl-9" placeholder="Search resources..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search resources" />
      </form>
      <div className="ml-auto flex items-center gap-4">
        <button className="relative rounded p-1.5 hover:bg-slate-100" onClick={() => navigate('/incidents?severity=Critical&status=Open')} aria-label={`${critical} open critical incidents`} title="Open critical incidents">
          <Bell size={20} />
          {critical > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{critical}</span>}
        </button>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white">{user.name[0].toUpperCase()}</span>
          <div className="hidden text-sm leading-tight sm:block"><p className="font-medium">{user.name}</p><Badge>{user.role}</Badge></div>
        </div>
      </div>
    </header>
  );
}
