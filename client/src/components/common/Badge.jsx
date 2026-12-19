const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  orange: 'bg-orange-50 text-orange-700 ring-orange-600/20',
};

// One lookup for every status/severity/health label used in the app.
const LABEL_TONE = {
  Running: 'green', Successful: 'green', Resolved: 'green', healthy: 'green', admin: 'blue',
  Stopped: 'slate', Closed: 'slate', Low: 'slate', viewer: 'slate', P4: 'slate', Maintenance: 'blue',
  Pending: 'amber', Investigating: 'amber', Medium: 'amber', warning: 'amber', engineer: 'blue', P3: 'amber',
  Degraded: 'orange', High: 'orange', 'In Progress': 'blue', P2: 'orange',
  Failed: 'red', Critical: 'red', Open: 'red', critical: 'red', down: 'red', P1: 'red', 'Rolled Back': 'orange',
};

export default function Badge({ children, tone }) {
  const t = TONES[tone || LABEL_TONE[children]] || TONES.slate;
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${t}`}>{children}</span>;
}
