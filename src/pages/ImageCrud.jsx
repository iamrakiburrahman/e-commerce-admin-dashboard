import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useList, useAction, api } from '../lib/hooks';
import { imgUrl } from '../lib/api';
import { PageHeader, Table, Pagination, Button, Input, Modal, Confirm, fmtDate, Actions, Detail } from '../components/ui';

// Shared CRUD screen for Categories & Banners (name + image)
export default function ImageCrud({ title, subtitle, queryKey, listUrl, createUrl, itemUrl }) {
  const l = useList(queryKey, listUrl);
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [view, setView] = useState(null);
  const close = () => setForm(null);

  const save = useAction(() => {
    const fd = new FormData();
    // backend expects the JSON payload inside a `data` field
    fd.append('data', JSON.stringify({ name: form.name }));
    if (form.file) fd.append('image', form.file);
    return form._id ? api.patch(itemUrl(form._id), fd) : api.post(createUrl, fd);
  }, { invalidate: [queryKey], success: 'Saved', onSuccess: close });
  const remove = useAction(() => api.delete(itemUrl(del._id)), { invalidate: [queryKey], success: 'Deleted', onSuccess: () => setDel(null) });

  const columns = [
    { header: 'Image', className: 'w-28', render: (r) => r.image ? <img src={imgUrl(r.image)} className="h-12 w-20 rounded-lg object-cover" /> : <div className="h-12 w-20 rounded-lg bg-stone-100" /> },
    { header: 'Name', render: (r) => <span className="font-medium text-stone-900">{r.name}</span> },
    { header: 'Created', render: (r) => fmtDate(r.createdAt) },
    { header: 'Actions', align: 'right', render: (r) => <Actions onView={() => setView(r)} onEdit={() => setForm({ _id: r._id, name: r.name, file: null, preview: r.image })} onDelete={() => setDel(r)} /> },
  ];
  return (
    <>
      <PageHeader title={title} subtitle={subtitle}><Button onClick={() => setForm({ name: '', file: null })}><Plus size={16} /> Add new</Button></PageHeader>
      <Table columns={columns} rows={l.rows} loading={l.isLoading} onRowClick={setView} />
      <Pagination pagination={l.pagination} page={l.page} setPage={l.setPage} />

      <Modal open={!!form} onClose={close} title={form?._id ? `Edit ${title.replace(/s$/, '')}` : `Add ${title.replace(/s$/, '')}`}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <Input label="Name" required value={form?.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {form?.preview && !form.file && <img src={imgUrl(form.preview)} className="h-32 w-full rounded-lg object-cover" />}
          <Input label="Image" type="file" accept="image/*" required={!form?._id} hint={form?._id ? 'Leave empty to keep the current image' : undefined} onChange={(e) => setForm({ ...form, file: e.target.files[0] })} />
          <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" type="button" onClick={close}>Cancel</Button><Button type="submit" loading={save.isPending}>Save</Button></div>
        </form>
      </Modal>

      <Modal open={!!view} onClose={() => setView(null)} size="md" title={view?.name} subtitle={`${title.replace(/s$/, '')} details`}>
        {view && (<div className="space-y-5">
          {view.image && <img src={imgUrl(view.image)} className="max-h-72 w-full rounded-xl object-cover" />}
          <Detail rows={[['Name', view.name], ['Created', fmtDate(view.createdAt)], ['Last updated', fmtDate(view.updatedAt)], ['ID', view._id]]} />
          <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
            <Button variant="ghost" onClick={() => { setDel(view); setView(null); }}>Delete</Button>
            <Button onClick={() => { setForm({ _id: view._id, name: view.name, file: null, preview: view.image }); setView(null); }}>Edit</Button>
          </div>
        </div>)}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} loading={remove.isPending} onConfirm={() => remove.mutate()} text={`Delete "${del?.name}"?`} confirmLabel="Delete" />
    </>
  );
}
