import Loader from './Loader';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

/** columns: [{ header, render(row), className }]. Handles loading, error and empty states. */
export default function DataTable({ columns, rows, loading, error, onRetry, emptyTitle, emptyHint }) {
  if (loading && !rows.length) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (!rows.length) return <EmptyState title={emptyTitle} hint={emptyHint} />;
  return (
    <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
          <tr>{columns.map((c) => <th key={c.header} className="whitespace-nowrap px-4 py-2.5">{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50/60">
              {columns.map((c) => <td key={c.header} className={`px-4 py-3 align-middle ${c.className || ''}`}>{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
