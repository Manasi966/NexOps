import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

/** Debounced search box plus any number of select filters. filters: [{ key, label, options }] */
export default function FilterBar({ values, onChange, filters = [], searchPlaceholder = 'Search...' }) {
  const [text, setText] = useState(values.search || '');
  useEffect(() => { setText(values.search || ''); }, [values.search]);
  useEffect(() => {
    if (text === (values.search || '')) return undefined;
    const t = setTimeout(() => onChange('search', text), 350);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input className="input pl-9" placeholder={searchPlaceholder} value={text} onChange={(e) => setText(e.target.value)} aria-label="Search" />
      </div>
      {filters.map((f) => (
        <select key={f.key} className="input w-auto" aria-label={f.label} value={values[f.key] || ''} onChange={(e) => onChange(f.key, e.target.value)}>
          <option value="">{f.label}</option>
          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ))}
    </div>
  );
}
