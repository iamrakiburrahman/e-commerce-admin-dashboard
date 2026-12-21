import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { PageHeader, Table, Button, Input, Modal, Confirm, Avatar, Badge, fmtDate, Actions, Detail } from '../components/ui';
import { useAuth } from '../lib/auth';

export default function Admins() {
  const { user } = useAuth();
  const q = useQuery({ queryKey: ['admins'], queryFn: () => get('/admin/get-admin') });
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [view, setView] = useState(null);
  const create = useAction(() => api.post('/admin/create-admin', form), { invalidate: ['admins'], success: 'Admin created', onSuccess: () => setForm(null) });
  const remove = useAction(() => api.delete(`/admin/${del._id}`), { invalidate: ['admins'], success: 'Deleted', onSuccess: () => setDel(null) });
  const phone = (a) => (a.contactNumber?.startsWith('admin-') ? '–' : a.contactNumber || '–');
  const columns = [
    { header: 'Admin', render: (a) => (<div className="flex items-center gap-3"><Avatar src={a.image} name={a.name} /><div className="leading-tight"><div className="font-medium text-stone-900">{a.name}{a._id === user.id && <span className="ml-2 text-xs text-stone-400">(you)</span>}</div><div className="text-xs text-stone-500">{a.email}</div></div></div>) },
    { header: 'Role', render: (a) => <Badge color={a.role === 'SUPER_ADMIN' ? 'orange' : 'blue'}>{a.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</Badge> },
    { header: 'Phone', render: phone },
    { header: 'Created', render: (a) => fmtDate(a.createdAt) },
    { header: 'Actions', align: 'right', render: (a) => <Actions onView={() => setView(a)} onDelete={a._id !== user.id ? () => setDel(a) : undefined} /> },
  ];
  return (
    <>
      <PageHeader title="Admins" subtitle="People with access to this dashboard"><Button onClick={() => setForm({ name: '', email: '', contactNumber: '', password: '' })}><Plus size={16} /> New admin</Button></PageHeader>
      <Table columns={columns} rows={q.data?.data} loading={q.isLoading} onRowClick={setView} />
      <Modal open={!!form} onClose={() => setForm(null)} title="Create admin" subtitle="The new admin can sign in right away">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
          <Input label="Full name" required value={form?.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" required value={form?.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone (optional)" value={form?.contactNumber || ''} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
          <Input label="Password" type="password" required value={form?.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" type="button" onClick={() => setForm(null)}>Cancel</Button><Button type="submit" loading={create.isPending}>Create admin</Button></div>
        </form>
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} size="md" title="Admin details">
        {view && (<div className="space-y-5"><div className="flex items-center gap-4"><Avatar src={view.image} name={view.name} size={52} /><div><div className="text-lg font-semibold">{view.name}</div><div className="text-sm text-stone-500">{view.email}</div></div></div>
          <Detail rows={[['Role', view.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'], ['Phone', phone(view)], ['Created', fmtDate(view.createdAt)], ['ID', view._id]]} /></div>)}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} loading={remove.isPending} onConfirm={() => remove.mutate()} text={`Delete admin "${del?.name}"? They will lose dashboard access.`} confirmLabel="Delete admin" />
    </>
  );
}
