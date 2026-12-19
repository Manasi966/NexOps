export default function StatCard({ label, value, icon: Icon, tone = 'blue', onClick }) {
  const tones = { blue: 'bg-blue-50 text-blue-600', green: 'bg-emerald-50 text-emerald-600', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-600', slate: 'bg-slate-100 text-slate-600' };
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={`card flex items-center gap-3 p-4 text-left ${onClick ? 'hover:border-brand-500' : ''}`}>
      <span className={`rounded-lg p-2.5 ${tones[tone]}`}><Icon size={20} /></span>
      <span>
        <span className="block text-2xl font-semibold leading-tight text-slate-900">{value}</span>
        <span className="text-sm text-slate-500">{label}</span>
      </span>
    </Tag>
  );
}
