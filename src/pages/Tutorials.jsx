import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { get, imgUrl } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { PageHeader, Table, Button, Input, Modal, Confirm, Actions, fmtDate } from '../components/ui';

export default function Tutorials() {
  const q = useQuery({ queryKey: ['tutorials'], queryFn: () => get('/tutorials') });
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [view, setView] = useState(null);
  const save = useAction(() => {
    const fd = new FormData();
    fd.append('data', JSON.stringify({ title: form.title }));
    if (form.file) fd.append('video', form.file);
    return form._id ? api.put(`/admin/tutorials/${form._id}`, fd) : api.post('/admin/tutorials', fd);
  }, { invalidate: ['tutorials'], success: 'Saved', onSuccess: () => setForm(null) });
  const remove = useAction(() => api.delete(`/admin/tutorials/${del._id}`), { invalidate: ['tutorials'], success: 'Deleted', onSuccess: () => setDel(null) });

  const columns = [
    { header: 'Title', render: (t) => <span className="font-medium text-stone-900">{t.title}</span> },
    { header: 'Video', render: (t) => <a href={imgUrl(t.videoUrl)} target="_blank" rel="noreferrer" className="text-orange-700 hover:underline">Open file</a> },
    { header: 'Added', render: (t) => fmtDate(t.createdAt) },
    { header: 'Actions', align: 'right', render: (t) => <Actions onView={() => setView(t)} onEdit={() => setForm({ _id: t._id, title: t.title, file: null })} onDelete={() => setDel(t)} /> },
  ];
  return (
    <>
      <PageHeader title="Tutorials" subtitle="How-to videos shown inside the app"><Button onClick={() => setForm({ title: '', file: null })}><Plus size={16} /> Add tutorial</Button></PageHeader>
      <Table columns={columns} rows={q.data?.data} loading={q.isLoading} onRowClick={setView} />
      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? 'Edit tutorial' : 'Add tutorial'}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <Input label="Title" required value={form?.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Video file" type="file" accept="video/*" required={!form?._id} hint={form?._id ? 'Leave empty to keep the current video' : 'mp4, webm, mov…'} onChange={(e) => setForm({ ...form, file: e.target.files[0] })} />
          <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" type="button" onClick={() => setForm(null)}>Cancel</Button><Button type="submit" loading={save.isPending}>Save</Button></div>
        </form>
      </Modal>
      <Modal open={!!view} onClose={() => setView(null)} size="lg" title={view?.title} subtitle={view && fmtDate(view.createdAt)}>
        {view && <video src={imgUrl(view.videoUrl)} controls className="w-full rounded-xl bg-black" />}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} loading={remove.isPending} onConfirm={() => remove.mutate()} text={`Delete tutorial "${del?.title}" and its video?`} confirmLabel="Delete tutorial" />
    </>
  );
}
