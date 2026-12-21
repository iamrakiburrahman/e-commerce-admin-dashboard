import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { get, imgUrl } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { PageHeader, Table, Pagination, Badge, Avatar, Confirm, fmtDate, statusColor, Actions, Modal, Detail, Section, FilterSelect } from '../components/ui';

const StatusSelect = ({ r, onChange }) => (
  <FilterSelect value={r.status} onChange={(e) => onChange({ id: r._id, status: e.target.value })} className="h-8 text-xs">
    <option value="under review">Under review</option><option value="resolved">Resolved</option>
  </FilterSelect>
);

export default function Reports() {
  const [page, setPage] = useState(1);
  const [del, setDel] = useState(null);
  const [view, setView] = useState(null);
  const q = useQuery({ queryKey: ['reports', page], queryFn: () => get('/admin/reports', { page, limit: 10 }) });
  const d = q.data?.data;
  const rows = Array.isArray(d) ? d : d?.reports || [];
  const pagination = q.data?.pagination || d?.meta;

  const setStatus = useAction(({ id, status }) => api.put(`/admin/reports/${id}/status`, { status }), {
    invalidate: ['reports'], success: 'Status updated',
    onSuccess: (res) => setView((v) => (v ? { ...v, status: res.data?.data?.status ?? v.status } : v)),
  });
  const remove = useAction(() => api.delete(`/admin/reports/${del._id}`), { invalidate: ['reports'], success: 'Deleted', onSuccess: () => { setDel(null); setView(null); } });

  const columns = [
    { header: 'Report', render: (r) => <span className="font-medium text-stone-900">{r.reportId}</span> },
    { header: 'Reported by', render: (r) => (<div className="flex items-center gap-2"><Avatar src={r.customerId?.image} name={r.customerId?.name} size={28} />{r.customerId?.name}</div>) },
    { header: 'Seller', render: (r) => r.sellerId?.name },
    { header: 'Type', render: (r) => r.type },
    { header: 'Date', render: (r) => fmtDate(r.createdAt) },
    { header: 'Status', render: (r) => <StatusSelect r={r} onChange={setStatus.mutate} /> },
    { header: 'Actions', align: 'right', render: (r) => <Actions onView={() => setView(r)} onDelete={() => setDel(r)} /> },
  ];
  return (
    <>
      <PageHeader title="Reports" subtitle="Issues reported by users" />
      <Table columns={columns} rows={rows} loading={q.isLoading} onRowClick={setView} />
      <Pagination pagination={pagination} page={page} setPage={setPage} />
      <Modal open={!!view} onClose={() => setView(null)} size="lg" title={`Report ${view?.reportId || ''}`} subtitle={view && `${view.type} · ${fmtDate(view.createdAt)}`}>
        {view && (<div className="space-y-6">
          {view.image && <img src={imgUrl(view.image)} className="max-h-64 w-full rounded-xl object-cover" />}
          <Detail rows={[['Type', view.type], ['Location', view.location], ['Reported by', view.customerId?.name], ['Seller', view.sellerId?.name],
            ['Status', <Badge color={statusColor(view.status)}>{view.status}</Badge>]]} />
          <Section title="Reason"><p className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">{view.reason}</p></Section>
          <div className="flex items-center justify-between border-t border-stone-100 pt-4">
            <div className="flex items-center gap-2 text-sm text-stone-500">Status <StatusSelect r={view} onChange={setStatus.mutate} /></div>
            <button onClick={() => setDel(view)} className="text-sm font-medium text-red-600 hover:underline">Delete report</button>
          </div>
        </div>)}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} loading={remove.isPending} onConfirm={() => remove.mutate()} text="Delete this report?" confirmLabel="Delete report" />
    </>
  );
}
