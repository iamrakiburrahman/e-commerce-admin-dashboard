import { useState } from 'react';
import { Star } from 'lucide-react';
import { useList, useAction, api } from '../lib/hooks';
import { PageHeader, Table, Pagination, Confirm, fmtDate, Actions, Modal, Detail } from '../components/ui';

const Stars = ({ n, size = 15 }) => (
  <span className="inline-flex items-center gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= n ? 'fill-amber-400 text-amber-400' : 'text-stone-300'} />)}</span>
);

export default function Feedback() {
  const l = useList('feedback', '/admin/feedback');
  const [del, setDel] = useState(null);
  const [view, setView] = useState(null);
  const remove = useAction(() => api.delete(`/admin/feedback/${del._id}`), { invalidate: ['feedback'], success: 'Deleted', onSuccess: () => { setDel(null); setView(null); } });
  const who = (r) => r.customer?.name || r.customer?.email || '–';
  const columns = [
    { header: 'User', render: (r) => <span className="font-medium text-stone-900">{who(r)}</span> },
    { header: 'Rating', render: (r) => <Stars n={r.rating} /> },
    { header: 'Comment', nowrap: false, render: (r) => <span className="line-clamp-1 block max-w-md">{r.comment || '–'}</span> },
    { header: 'Date', render: (r) => fmtDate(r.createdAt) },
    { header: 'Actions', align: 'right', render: (r) => <Actions onView={() => setView(r)} onDelete={() => setDel(r)} /> },
  ];
  return (
    <>
      <PageHeader title="Feedback" subtitle="App feedback and ratings from users" />
      <Table columns={columns} rows={l.rows} loading={l.isLoading} onRowClick={setView} />
      <Pagination pagination={l.pagination} page={l.page} setPage={l.setPage} />
      <Modal open={!!view} onClose={() => setView(null)} size="md" title="Feedback" subtitle={view && fmtDate(view.createdAt)}>
        {view && (<div className="space-y-5">
          <div className="flex items-center gap-3"><Stars n={view.rating} size={24} /><span className="text-lg font-semibold">{view.rating} / 5</span></div>
          <p className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">{view.comment || 'No comment'}</p>
          <Detail rows={[['User', who(view)], ['Email', view.customer?.email], ['Feedback ID', view.reviewId], ['Date', fmtDate(view.createdAt)]]} />
        </div>)}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} loading={remove.isPending} onConfirm={() => remove.mutate()} text="Delete this feedback?" confirmLabel="Delete feedback" />
    </>
  );
}
