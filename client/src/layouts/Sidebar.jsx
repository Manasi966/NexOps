import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Rocket, AlertOctagon, Activity, ScrollText, Users, Settings, LogOut, Cloud } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/resources', label: 'Cloud Resources', icon: Server },
  { to: '/deployments', label: 'Deployments', icon: Rocket },
  { to: '/incidents', label: 'Incidents', icon: AlertOctagon },
  { to: '/monitoring', label: 'Monitoring', icon: Activity },
  { to: '/activity', label: 'Activity Logs', icon: ScrollText, roles: ['admin'] },
  { to: '/team', label: 'Team', icon: Users, roles: ['admin'] },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const item = 'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition';
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-navy-900 text-slate-300 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-2 px-5 py-5 text-white">
          <Cloud className="text-brand-500" size={24} />
          <span className="text-lg font-bold tracking-tight">NexOps</span>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Main">
          {LINKS.filter((l) => !l.roles || l.roles.includes(user.role)).map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose}
              className={({ isActive }) => `${item} ${isActive ? 'bg-brand-500 text-white' : 'hover:bg-navy-700 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-navy-700 p-3">
          <button onClick={logout} className={`${item} w-full hover:bg-navy-700 hover:text-white`}><LogOut size={18} /> Logout</button>
        </div>
      </aside>
    </>
  );
}
