import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', hint }) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center">
      <Inbox className="text-slate-300" size={32} />
      <p className="font-medium text-slate-700">{title}</p>
      {hint && <p className="max-w-sm text-sm text-slate-500">{hint}</p>}
    </div>
  );
}
