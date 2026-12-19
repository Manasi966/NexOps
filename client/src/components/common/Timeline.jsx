import { formatDate } from '../../utils/format';

/** items: [{ label, at, by }] shown newest first. */
export default function Timeline({ items }) {
  return (
    <ol className="relative ml-2 border-l border-slate-200">
      {[...items].reverse().map((it, i) => (
        <li key={i} className="mb-4 ml-4">
          <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
          <p className="text-sm font-medium text-slate-800">{it.label}</p>
          <p className="text-xs text-slate-500">{formatDate(it.at)}{it.by ? ` by ${it.by}` : ''}</p>
        </li>
      ))}
    </ol>
  );
}
