import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Ban, CheckCircle } from 'lucide-react';
import { useList, useAction, api } from '../lib/hooks';
import { get } from '../lib/api';
import { PageHeader, SearchBox, Table, Pagination, Avatar, Badge, statusColor, Confirm, fmtDate, Actions, ActBtn, Modal, Detail, money, Section } from '../components/ui';

function History({ url }) {
  const q = useQuery({ queryKey: ['hist', url], queryFn: () => get(url, { limit: 5 }) });
  const rows = q.data?.data || [];
  if (q.isLoading) return <p className="text-sm text-stone-400">Loading…</p>;
  if (!rows.length) return <p className="rounded-lg border border-dashed border-stone-200 p-4 text-center text-sm text-stone-400">No orders yet</p>;
  return (
    <ul className="divide-y divide-stone-100 rounded-lg border border-stone-200">
      {rows.map((o) => (
        <li key={o._id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
          <span className="truncate font-medium text-stone-800">{o.productId?.title || 'Product'}</span>
          <span className="flex shrink-0 items-center gap-2"><b>{money(o.totalPrice)}</b><Badge color={statusColor(o.status)}>{o.status}</Badge></span>
        </li>
      ))}
    </ul>
  );
}

function UserView({ id, onClose }) {
  const q = useQuery({ queryKey: ['user', id], queryFn: () => get(`/admin/users-managments/${id}`), enabled: !!id });
  const u = q.data?.data;
  return (
    <Modal open={!!id} onClose={onClose} size="lg" title="User details">
      {!u ? <p className="py-10 text-center text-stone-400">Loading…</p> : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar src={u.image} name={u.name} size={56} />
            <div>
              <div className="text-lg font-semibold text-stone-900">{u.name}</div>
              <div className="text-sm text-stone-500">{u.email}</div>
              <div className="mt-2 flex gap-2"><Badge color={statusColor(u.status)}>{u.status}</Badge><Badge color={u.verified ? 'green' : 'gray'}>{u.verified ? 'Verified' : 'Unverified'}</Badge></div>
            </div>
          </div>
          <Detail rows={[['Phone', u.contactNumber], ['Location', u.location], ['Address', u.address], ['Joined', fmtDate(u.createdAt)]]} />
          <div className="grid gap-6 md:grid-cols-2">
            <Section title="Sales (as seller)"><History url={`/admin/users-managments/seller-history/${id}`} /></Section>
            <Section title="Purchases (as buyer)"><History url={`/admin/users-managments/buyer-history/${id}`} /></Section>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function UsersPage() {
  const l = useList('users', '/admin/users-managments');
  const [target, setTarget] = useState(null);
  const [viewId, setViewId] = useState(null);
  const toggle = useAction(({ id, status }) => api.put(`/admin/users-managments/status/${id}`, { status }), {
    invalidate: ['users', 'user'], success: 'User status updated', onSuccess: () => setTarget(null),
  });
  const next = target?.status === 'banned' ? 'active' : 'banned';

  const columns = [
    { header: 'User', render: (u) => (<div className="flex items-center gap-3"><Avatar src={u.image} name={u.name} /><div className="leading-tight"><div className="font-medium text-stone-900">{u.name || '–'}</div><div className="text-xs text-stone-500">{u.email}</div></div></div>) },
    { header: 'Phone', render: (u) => u.contactNumber || '–' },
    { header: 'Location', render: (u) => u.location || '–' },
    { header: 'Joined', render: (u) => fmtDate(u.createdAt) },
    { header: 'Status', render: (u) => <Badge color={statusColor(u.status)}>{u.status}</Badge> },
    { header: 'Actions', align: 'right', render: (u) => (
      <Actions onView={() => setViewId(u._id)}>
        {u.status === 'banned'
          ? <ActBtn kind="edit" icon={CheckCircle} onClick={() => setTarget(u)}>Unban</ActBtn>
          : <ActBtn kind="delete" icon={Ban} onClick={() => setTarget(u)}>Ban</ActBtn>}
      </Actions>) },
  ];
  return (
    <>
      <PageHeader title="Users" subtitle="Registered customers and sellers"><SearchBox onChange={l.setSearch} placeholder="Search name or email…" /></PageHeader>
      <Table columns={columns} rows={l.rows} loading={l.isLoading} onRowClick={(u) => setViewId(u._id)} />
      <Pagination pagination={l.pagination} page={l.page} setPage={l.setPage} />
      <UserView id={viewId} onClose={() => setViewId(null)} />
      <Confirm open={!!target} onClose={() => setTarget(null)} loading={toggle.isPending}
        text={`${next === 'banned' ? 'Ban' : 'Unban'} ${target?.name || 'this user'}?`}
        onConfirm={() => toggle.mutate({ id: target._id, status: next })}
        confirmLabel={next === 'banned' ? 'Ban user' : 'Unban user'} danger={next === 'banned'}
        note={next === 'banned' ? 'They will not be able to use their account until unbanned.' : 'They will be able to use their account again.'} />
    </>
  );
}
