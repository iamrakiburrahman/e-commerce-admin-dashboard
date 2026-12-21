import { useState } from 'react';
import { Send } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { Card, PageHeader, Table, Button, Input, Textarea, Select, fmtDate, Confirm } from '../components/ui';

export default function Notifications() {
  const [f, setF] = useState({ title: '', message: '', receiver: '' });
  const [confirm, setConfirm] = useState(false);
  const users = useQuery({ queryKey: ['users-all'], queryFn: () => get('/admin/users-managments', { limit: 100 }) });
  const sent = useQuery({ queryKey: ['admin-notifs'], queryFn: () => get('/admin/notifications/admin') });
  const send = useAction(() => api.post('/admin/notifications/send-notification', { title: f.title, message: f.message, ...(f.receiver ? { receiver: f.receiver } : {}) }),
    { success: 'Notification sent', onSuccess: () => { setConfirm(false); setF({ title: '', message: '', receiver: '' }); sent.refetch(); } });
  const rows = [...(sent.data?.data || [])].reverse().slice(0, 50);

  const columns = [
    { header: 'Title', render: (n) => <span className="font-medium text-stone-900">{n.title || '–'}</span> },
    { header: 'Message', nowrap: false, render: (n) => <span className="line-clamp-2 block max-w-md">{n.text}</span> },
    { header: 'Date', render: (n) => fmtDate(n.createdAt) },
  ];
  return (
    <>
      <PageHeader title="Notifications" subtitle="Send push notifications to your users" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="h-fit p-6 lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-stone-800">New notification</h3>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setConfirm(true); }}>
            <Select label="Send to" value={f.receiver} onChange={(e) => setF({ ...f, receiver: e.target.value })}>
              <option value="">All users</option>
              {(users.data?.data || []).map((u) => <option key={u._id} value={u._id}>{u.name} ({u.email || u.contactNumber})</option>)}
            </Select>
            <Input label="Title" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            <Textarea label="Message" rows={4} required value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
            <Button type="submit" className="w-full"><Send size={15} /> Send notification</Button>
          </form>
        </Card>
        <div className="lg:col-span-3">
          <h3 className="mb-3 text-sm font-semibold text-stone-800">Recent admin notifications</h3>
          <Table columns={columns} rows={rows} loading={sent.isLoading} empty="No notifications sent yet" />
        </div>
      </div>
      <Confirm open={confirm} onClose={() => setConfirm(false)} loading={send.isPending} onConfirm={() => send.mutate()} danger={false}
        title="Send notification?" confirmLabel="Send now"
        text={f.receiver ? 'Send this notification to the selected user?' : 'Send this notification to ALL users?'}
        note="Notifications are delivered immediately and cannot be recalled." />
    </>
  );
}
