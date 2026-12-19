export function Field({ label, children, hint }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const TextInput = ({ label, hint, ...props }) => <Field label={label} hint={hint}><input className="input" {...props} /></Field>;

export const TextArea = ({ label, hint, ...props }) => <Field label={label} hint={hint}><textarea rows={3} className="input" {...props} /></Field>;

/** options: array of strings or { value, label } */
export function SelectInput({ label, options, placeholder, ...props }) {
  return (
    <Field label={label}>
      <select className="input" {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const { value, label: text } = typeof o === 'string' ? { value: o, label: o } : o;
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    </Field>
  );
}

export const FormError = ({ message }) => message
  ? <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</div>
  : null;
