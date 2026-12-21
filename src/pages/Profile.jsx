import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { Card, PageHeader, Button, Input, Avatar } from '../components/ui';

export default function Profile() {
  const { user } = useAuth();
  const q = useQuery({ queryKey: ['me'], queryFn: () => get('/users/profile') });
  const [p, setP] = useState({ name: '', contactNumber: '', address: '' });
  const [file, setFile] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const me = q.data?.data;
  useEffect(() => { if (me) setP({ name: me.name || '', contactNumber: me.contactNumber || '', address: me.address || '' }); }, [me]);

  const saveProfile = useAction(() => {
    const fd = new FormData();
    fd.append('data', JSON.stringify({ name: p.name, ...(p.contactNumber ? { contactNumber: p.contactNumber } : {}), address: p.address }));
    if (file) fd.append('image', file);
    return api.patch('/users/profile', fd);
  }, { success: 'Profile updated', onSuccess: () => { q.refetch(); setFile(null); } });
  const savePw = useAction(() => api.post('/auth/change-password', pw), { success: 'Password changed', onSuccess: () => setPw({ currentPassword: '', newPassword: '', confirmPassword: '' }) });
  const mismatch = pw.confirmPassword && pw.newPassword !== pw.confirmPassword;

  return (
    <>
      <PageHeader title="My Profile" subtitle="Your account details and password" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-4"><Avatar src={me?.image} name={me?.name || user.name} size={56} />
            <div><div className="font-semibold text-stone-900">{me?.name}</div><div className="text-sm text-stone-500">{me?.email}</div></div></div>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); saveProfile.mutate(); }}>
            <Input label="Full name" required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
            <Input label="Phone" value={p.contactNumber} onChange={(e) => setP({ ...p, contactNumber: e.target.value })} />
            <Input label="Address" value={p.address} onChange={(e) => setP({ ...p, address: e.target.value })} />
            <Input label="Profile photo" type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
            <div className="flex justify-end"><Button type="submit" loading={saveProfile.isPending}>Save profile</Button></div>
          </form>
        </Card>
        <Card className="h-fit p-6">
          <h3 className="mb-4 text-sm font-semibold text-stone-800">Change password</h3>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!mismatch) savePw.mutate(); }}>
            <Input label="Current password" type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            <Input label="New password" type="password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            <Input label="Confirm new password" type="password" required value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} hint={mismatch ? 'Passwords do not match' : undefined} />
            <div className="flex justify-end"><Button type="submit" loading={savePw.isPending} disabled={mismatch}>Update password</Button></div>
          </form>
        </Card>
      </div>
    </>
  );
}
