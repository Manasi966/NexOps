export default function DetailGrid({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
      {items.filter(Boolean).map(([label, value]) => (
        <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-0.5 font-medium text-slate-800">{value ?? '-'}</dd></div>
      ))}
    </dl>
  );
}
