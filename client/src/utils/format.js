export const formatDate = (d) => (d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '-');
export const formatDay = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const formatHour = (d) => new Date(d).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
export const toOption = (v) => ({ value: v, label: v });
