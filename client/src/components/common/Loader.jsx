import { Loader2 } from 'lucide-react';

export default function Loader({ full = false, label = 'Loading...' }) {
  return (
    <div className={`flex items-center justify-center gap-2 text-sm text-slate-500 ${full ? 'min-h-screen' : 'py-12'}`}>
      <Loader2 className="animate-spin" size={18} /> {label}
    </div>
  );
}
