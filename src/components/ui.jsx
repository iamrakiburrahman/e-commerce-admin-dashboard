import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Search, Loader2, Eye, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { imgUrl } from '../lib/api';

/* ---------- layout primitives ---------- */
export const Card = ({ className = '', children }) => (
  <div className={`rounded-xl border border-stone-200 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] ${className}`}>{children}</div>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-stone-900">{title}</h1>
      {subtitle && <p className="mt-0.5 text-sm text-stone-500">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);

export const Section = ({ title, children }) => (
  <div>
    <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">{title}</h4>
    {children}
  </div>
);

/* ---------- form controls ---------- */
const btnColors = {
  primary: 'bg-orange-600 text-white shadow-sm hover:bg-orange-700',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700',
  ghost: 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50',
};
export const Button = ({ variant = 'primary', className = '', loading, children, ...p }) => (
  <button
    {...p}
    disabled={p.disabled || loading}
    className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${btnColors[variant]} ${className}`}
  >
    {loading && <Loader2 size={14} className="animate-spin" />}
    {children}
  </button>
);

export const fieldCls =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100';

export const Field = ({ label, hint, children }) => (
  <label className="block text-sm">
    {label && <span className="mb-1.5 block font-medium text-stone-700">{label}</span>}
    {children}
    {hint && <span className="mt-1 block text-xs text-stone-400">{hint}</span>}
  </label>
);
export const Input = ({ label, hint, className = '', ...p }) => (
  <Field label={label} hint={hint}><input {...p} className={`${fieldCls} ${className}`} /></Field>
);
export const Textarea = ({ label, hint, className = '', ...p }) => (
  <Field label={label} hint={hint}><textarea {...p} className={`${fieldCls} ${className}`} /></Field>
);
export const Select = ({ label, hint, className = '', children, ...p }) => (
  <Field label={label} hint={hint}><select {...p} className={`${fieldCls} ${className}`}>{children}</select></Field>
);
export const FilterSelect = ({ className = '', ...p }) => (
  <select {...p} className={`h-9 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none focus:border-orange-500 ${className}`} />
);

export const SearchBox = ({ value, onChange, placeholder = 'Search...' }) => {
  const [v, setV] = useState(value || '');
  useEffect(() => {
    const t = setTimeout(() => onChange(v), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [v]);
  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-2.5 text-stone-400" />
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-64 rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm outline-none placeholder:text-stone-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
      />
    </div>
  );
};

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="mb-5 flex gap-1 overflow-x-auto border-b border-stone-200">
    {tabs.map((t) => (
      <button
        key={t.key}
        onClick={() => onChange(t.key)}
        className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
          value === t.key ? 'border-orange-600 text-orange-700' : 'border-transparent text-stone-500 hover:text-stone-800'
        }`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

/* ---------- badges / avatars ---------- */
const badgeColors = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  yellow: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  orange: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  gray: 'bg-stone-100 text-stone-600 ring-stone-500/20',
};
const dotColors = { green: 'bg-emerald-500', red: 'bg-red-500', yellow: 'bg-amber-500', blue: 'bg-sky-500', orange: 'bg-orange-500', gray: 'bg-stone-400' };
export const Badge = ({ color = 'gray', children }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${badgeColors[color]}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${dotColors[color]}`} />
    {children}
  </span>
);

export const statusColor = (s) =>
  ({
    active: 'green', available: 'green', completed: 'green', resolved: 'green',
    banned: 'red', blocked: 'red', cancelled: 'red', rejected: 'red',
    sold: 'blue', pending: 'yellow', 'under review': 'yellow',
  })[String(s).toLowerCase()] || 'gray';

export const Avatar = ({ src, name, size = 32 }) =>
  src ? (
    <img src={imgUrl(src)} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  ) : (
    <div style={{ width: size, height: size, fontSize: size * 0.4 }} className="flex shrink-0 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-700">
      {(name || '?')[0]?.toUpperCase()}
    </div>
  );

/* ---------- table ---------- */
const alignCls = { left: 'text-left', right: 'text-right', center: 'text-center' };
export function Table({ columns, rows, loading, empty = 'No data found', onRowClick }) {
  const handleRow = (r) => (e) => {
    if (!onRowClick || e.target.closest('button, a, input, select, textarea, label, video')) return;
    onRowClick(r);
  };
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/80">
              {columns.map((c, i) => (
                <th key={i} className={`whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500 ${alignCls[c.align || 'left']} ${c.className || ''}`}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr><td colSpan={columns.length} className="px-4 py-14 text-center text-stone-400">Loading…</td></tr>
            ) : !rows?.length ? (
              <tr><td colSpan={columns.length} className="px-4 py-14 text-center text-stone-400">{empty}</td></tr>
            ) : (
              rows.map((r, i) => (
                <tr key={r._id || i} onClick={handleRow(r)} className={`transition hover:bg-orange-50/40 ${onRowClick ? 'cursor-pointer' : ''}`}>
                  {columns.map((c, j) => (
                    <td key={j} className={`px-4 py-3 align-middle text-stone-700 ${alignCls[c.align || 'left']} ${c.nowrap === false ? '' : 'whitespace-nowrap'} ${c.className || ''}`}>
                      {c.render(r, i)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function Pagination({ pagination, page, setPage }) {
  if (!pagination || pagination.totalPage <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-stone-500">
      <span>Page {page} of {pagination.totalPage} · {pagination.total} total</span>
      <div className="flex gap-2">
        <Button variant="ghost" className="w-9 px-0" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></Button>
        <Button variant="ghost" className="w-9 px-0" disabled={page >= pagination.totalPage} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></Button>
      </div>
    </div>
  );
}

/* ---------- modal ---------- */
export function Modal({ open, onClose, title, subtitle, size = 'md', children }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  const w = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-4xl' }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-[2px]" onMouseDown={onClose}>
      <div className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-stone-900/5 ${w}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-stone-200 px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-stone-900">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-sm text-stone-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="-mr-1 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Confirm({ open, onClose, onConfirm, title = 'Are you sure?', text, loading, confirmLabel = 'Confirm', danger = true, note = 'This action cannot be undone.' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3">
        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}><AlertTriangle size={18} /></span>
        <div className="text-sm">
          <p className="text-stone-700">{text}</p>
          {note && <p className="mt-1 text-stone-400">{note}</p>}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

/* ---------- stat card ---------- */
export const StatCard = ({ label, value, icon: Icon, hint }) => (
  <Card className="p-5">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-stone-500">{label}</span>
      {Icon && <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600"><Icon size={18} /></span>}
    </div>
    <div className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">{value ?? '–'}</div>
    {hint && <div className="mt-1 text-xs text-stone-400">{hint}</div>}
  </Card>
);

/* ---------- row actions ---------- */
const actStyle = {
  view: 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  edit: 'text-orange-700 hover:bg-orange-50',
  delete: 'text-red-600 hover:bg-red-50',
};
export const ActBtn = ({ kind = 'view', icon: Icon, children, ...p }) => (
  <button
    type="button"
    {...p}
    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition ${actStyle[kind]}`}
  >
    {Icon && <Icon size={14} />}
    {children}
  </button>
);
export const Actions = ({ onView, onEdit, onDelete, children }) => (
  <div className="flex items-center justify-end gap-0.5">
    {onView && <ActBtn kind="view" icon={Eye} onClick={onView}>View</ActBtn>}
    {onEdit && <ActBtn kind="edit" icon={Pencil} onClick={onEdit}>Edit</ActBtn>}
    {children}
    {onDelete && <ActBtn kind="delete" icon={Trash2} onClick={onDelete}>Delete</ActBtn>}
  </div>
);

/* ---------- details ---------- */
export const Detail = ({ rows, cols = 2 }) => (
  <dl className={`grid gap-x-6 gap-y-4 ${cols === 2 ? 'sm:grid-cols-2' : ''}`}>
    {rows.filter(Boolean).map(([k, v]) => (
      <div key={k}>
        <dt className="text-xs text-stone-400">{k}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-stone-800">{v === undefined || v === null || v === '' ? '–' : v}</dd>
      </div>
    ))}
  </dl>
);

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '–');
export const money = (n) => '$' + Number(n || 0).toLocaleString();
