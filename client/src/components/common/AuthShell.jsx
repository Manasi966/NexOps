import { Cloud } from 'lucide-react';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-navy-900 p-12 text-slate-300 lg:flex">
        <div className="flex items-center gap-2 text-white"><Cloud className="text-brand-500" size={28} /><span className="text-2xl font-bold">NexOps</span></div>
        <div>
          <h2 className="max-w-md text-3xl font-semibold leading-snug text-white">One place to see your infrastructure, releases and incidents.</h2>
          <p className="mt-3 max-w-md text-sm">Track cloud resources, follow deployments, triage incidents and get rule-based troubleshooting guidance.</p>
        </div>
        <p className="text-xs">Fixing Cloud, Fixing DevOps.</p>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
          {children}
          <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>
        </div>
      </div>
    </div>
  );
}
