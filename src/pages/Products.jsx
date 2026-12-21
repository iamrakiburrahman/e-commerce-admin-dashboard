import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useList, useAction, api } from '../lib/hooks';
import { get, imgUrl } from '../lib/api';
import { PageHeader, SearchBox, Table, Pagination, Badge, statusColor, Button, Confirm, money, fmtDate, Modal, Actions, Detail, Section, Avatar, FilterSelect } from '../components/ui';


function ProductView({ id, onClose }) {
  const q = useQuery({ queryKey: ['product', id], queryFn: () => get(`/admin/product-managments/${id}`), enabled: !!id });
  const p = q.data?.data;
  const [img, setImg] = useState(0);
  return (
    <Modal open={!!id} onClose={onClose} size="lg" title={p?.title || 'Product details'} subtitle={p && `${p.category} · listed ${fmtDate(p.createdAt)}`}>
      {!p ? <p className="py-10 text-center text-stone-400">Loading...</p> : (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-5">
            <div className="md:col-span-3">
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-stone-100">
                {p.images?.[img] ? <img src={imgUrl(p.images[img])} className="h-full w-full object-cover" /> : <span className="text-stone-400">No image</span>}
              </div>
              {p.images?.length > 1 && (
                <div className="mt-2 flex gap-2 overflow-x-auto">
                  {p.images.map((i, n) => (
                    <img key={i} src={imgUrl(i)} onClick={() => setImg(n)} className={`h-14 w-14 cursor-pointer rounded-lg object-cover ring-2 ${n === img ? 'ring-orange-600' : 'ring-transparent'}`} />
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-3 md:col-span-2">
              <div className="text-3xl font-semibold tracking-tight text-stone-900">{money(p.price)}</div>
              <div className="flex gap-2"><Badge color={statusColor(p.status)}>{p.status}</Badge><Badge color="gray">{p.condition}</Badge></div>
              <p className="text-sm leading-relaxed text-stone-600">{p.description}</p>
              {p.additionalInfo && <p className="rounded-lg bg-stone-50 p-3 text-xs text-stone-600">{p.additionalInfo}</p>}
            </div>
          </div>
          <Section title="Overview">
            <Detail rows={[['Location', p.location], ['Views', p.totalViews], ['Likes', p.liked], ['In carts', p.countAddToCart]]} />
          </Section>
          <div className="grid gap-4 sm:grid-cols-2">
            {[['Seller', p.sellerId], ['Buyer', p.buyerId]].map(([label, u]) => (
              <Section key={label} title={label}>
                {u ? (
                  <div className="flex items-center gap-3 rounded-lg border border-stone-200 p-3">
                    <Avatar src={u.image} name={u.name} />
                    <div className="min-w-0 text-sm"><div className="font-semibold">{u.name}</div><div className="truncate text-xs text-stone-500">{u.email || u.contactNumber}</div></div>
                  </div>
                ) : <p className="text-sm text-stone-400">Not sold yet</p>}
              </Section>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Products() {
  const [status, setStatus] = useState('');
  const l = useList('products', '/admin/product-managments', status ? { status } : {});
  const [sel, setSel] = useState([]);
  const [del, setDel] = useState(null); // product | 'bulk'
  const [viewId, setViewId] = useState(null);
  const done = () => { setDel(null); setSel([]); };
  const remove = useAction(
    () => del === 'bulk' ? api.post('/admin/product-managments/delete-multiple', { productIds: sel }) : api.delete(`/admin/product-managments/${del._id}`),
    { invalidate: ['products'], success: 'Deleted', onSuccess: done },
  );
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const allIds = l.rows.map((p) => p._id);
  const allSel = allIds.length > 0 && allIds.every((i) => sel.includes(i));
  const columns = [
    { header: <input type="checkbox" className="accent-orange-600" checked={allSel} onChange={() => setSel(allSel ? [] : allIds)} />, className: 'w-10', render: (p) => <input type="checkbox" className="accent-orange-600" checked={sel.includes(p._id)} onChange={() => toggle(p._id)} /> },
    { header: 'Product', render: (p) => (<div className="flex items-center gap-3">
      {p.images?.[0] ? <img src={imgUrl(p.images[0])} className="h-10 w-10 rounded-lg object-cover" /> : <div className="h-10 w-10 rounded-lg bg-stone-100" />}
      <span className="max-w-[220px] truncate font-medium text-stone-900">{p.title}</span></div>) },
    { header: 'Category', render: (p) => p.category },
    { header: 'Location', render: (p) => p.location },
    { header: 'Listed', render: (p) => fmtDate(p.createdAt) },
    { header: 'Price', align: 'right', render: (p) => <span className="font-medium text-stone-900">{money(p.price)}</span> },
    { header: 'Status', render: (p) => <Badge color={statusColor(p.status)}>{p.status}</Badge> },
    { header: 'Actions', align: 'right', render: (p) => <Actions onView={() => setViewId(p._id)} onDelete={() => setDel(p)} /> },
  ];
  return (
    <>
      <PageHeader title="Products" subtitle="All marketplace listings">
        {sel.length > 0 && <Button variant="danger" onClick={() => setDel('bulk')}>Delete selected ({sel.length})</Button>}
        <FilterSelect value={status} onChange={(e) => { setStatus(e.target.value); l.setPage(1); }}>
          <option value="">All status</option><option value="available">Available</option><option value="sold">Sold</option>
        </FilterSelect>
        <SearchBox onChange={l.setSearch} placeholder="Search title, location, category…" />
      </PageHeader>
      <Table columns={columns} rows={l.rows} loading={l.isLoading} onRowClick={(p) => setViewId(p._id)} />
      <Pagination pagination={l.pagination} page={l.page} setPage={l.setPage} />
      <ProductView id={viewId} onClose={() => setViewId(null)} />
      <Confirm open={!!del} onClose={() => setDel(null)} loading={remove.isPending} onConfirm={() => remove.mutate()}
        text={del === 'bulk' ? `Delete ${sel.length} selected products permanently?` : `Delete "${del?.title}" permanently?`} confirmLabel={del === 'bulk' ? `Delete ${sel.length} products` : 'Delete product'} />
    </>
  );
}
