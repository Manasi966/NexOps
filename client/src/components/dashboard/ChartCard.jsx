export default function ChartCard({ title, note, children }) {
  return (
    <section className="card p-4">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {note && <p className="mb-2 text-xs text-slate-500">{note}</p>}
      <div className="mt-2 h-60">{children}</div>
    </section>
  );
}
