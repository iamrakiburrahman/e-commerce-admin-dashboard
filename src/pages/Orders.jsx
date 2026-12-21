import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useList } from '../lib/hooks';
import { get } from '../lib/api';
import { PageHeader, SearchBox, Table, Pagination, Badge, statusColor, Avatar, money, fmtDate, Actions, Modal, Detail, Section, FilterSelect } from '../components/ui';

function OrderView({ id, onClose }) {
  const q = useQuery({ queryKey: ['order', id], queryFn: () => get(`/orders/transaction/${id}`), enabled: !!id });
  const o = q.data?.data;
  return (
    <Modal open={!!id} onClose={onClose} size="lg" title={`Order ${o?.orderNumber || ''}`} subtitle={o && fmtDate(o.createdAt)}>
      {!o ? <p className="py-10 text-center text-stone-400">Loading…</p> : (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-5">
            <div><div className="text-xs text-stone-500">Total amount</div><div className="text-3xl font-semibold tracking-tight text-stone-900">{money(o.totalPrice)}</div></div>
            <div className="flex gap-2"><Badge color={statusColor(o.status)}>{o.status}</Badge><Badge color={o.isPaid ? 'green' : 'yellow'}>{o.isPaid ? 'Paid' : 'Unpaid'}</Badge></div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Section title="Seller"><Detail cols={1} rows={[['Name', o.sellerId?.name], ['Email', o.sellerId?.email], ['Confirmed', o.confirmByseller ? 'Yes' : 'No']]} /></Section>
            <Section title="Buyer"><Detail cols={1} rows={[['Name', o.customerId?.name], ['Email', o.customerId?.email], ['Phone', o.customerId?.contactNumber], ['Confirmed', o.confirmBybyer ? 'Yes' : 'No']]} /></Section>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Orders() {
  const [status, setStatus] = useState('');
  const [viewId, setViewId] = useState(null);
  const l = useList('orders', '/orders/transaction', status ? { status } : {});
  const columns = [
    { header: 'Order', render: (o) => <span className="font-medium text-stone-900">{o.orderNumber || o._id.slice(-6)}</span> },
    { header: 'Seller', render: (o) => (<div className="flex items-center gap-2"><Avatar src={o.sellerId?.image} name={o.sellerId?.name} size={28} />{o.sellerId?.name || '–'}</div>) },
    { header: 'Date', render: (o) => fmtDate(o.createdAt) },
    { header: 'Amount', align: 'right', render: (o) => <span className="font-medium text-stone-900">{money(o.totalPrice)}</span> },
    { header: 'Payment', render: (o) => <Badge color={o.isPaid ? 'green' : 'yellow'}>{o.isPaid ? 'Paid' : 'Unpaid'}</Badge> },
    { header: 'Status', render: (o) => <Badge color={statusColor(o.status)}>{o.status}</Badge> },
    { header: 'Actions', align: 'right', render: (o) => <Actions onView={() => setViewId(o._id)} /> },
  ];
  return (
    <>
      <PageHeader title="Transactions" subtitle="Orders placed on the platform">
        <FilterSelect value={status} onChange={(e) => { setStatus(e.target.value); l.setPage(1); }}>
          <option value="">All status</option><option value="pending">Pending</option><option value="completed">Completed</option>
        </FilterSelect>
        <SearchBox onChange={l.setSearch} />
      </PageHeader>
      <Table columns={columns} rows={l.rows} loading={l.isLoading} onRowClick={(o) => setViewId(o._id)} />
      <Pagination pagination={l.pagination} page={l.page} setPage={l.setPage} />
      <OrderView id={viewId} onClose={() => setViewId(null)} />
    </>
  );
}
