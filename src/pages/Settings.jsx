import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import JoditEditor from 'jodit-react';
import { get } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { Card, PageHeader, Tabs, Button, Input, Badge } from '../components/ui';

const PAGES = [
  { key: 'privacyPolicy', label: 'Privacy Policy', hint: 'Shown to users in the app under Privacy Policy.' },
  { key: 'termsOfService', label: 'Terms & Conditions', hint: 'Shown to users in the app under Terms & Conditions.' },
  { key: 'aboutUs', label: 'About Us', hint: 'Shown to users in the app under About Us.' },
  { key: 'support', label: 'Support Text', hint: 'Help / support information shown in the app.' },
];

const joditConfig = {
  height: 440,
  minHeight: 300,
  toolbarAdaptive: false,
  toolbarSticky: false,
  showCharsCounter: false,
  showWordsCounter: false,
  showXPathInStatusbar: false,
  askBeforePasteHTML: false,
  defaultActionOnPaste: 'insert_clear_html',
  placeholder: 'Start writing…',
  buttons: ['paragraph', 'bold', 'italic', 'underline', 'strikethrough', '|', 'ul', 'ol', 'outdent', 'indent', 'align', '|',
    'link', 'table', 'hr', '|', 'undo', 'redo', 'eraser', '|', 'fullsize'],
};

function PageEditor({ field, hint, initial, refetch }) {
  const [text, setText] = useState(initial || '');
  const latest = useRef(initial || '');
  const [dirty, setDirty] = useState(false);
  useEffect(() => { setText(initial || ''); latest.current = initial || ''; setDirty(false); }, [initial, field]);
  // HTML string produced by the editor is what gets stored in the database
  const save = useAction(() => api.put('/settings', { [field]: latest.current }), { success: 'Saved', onSuccess: refetch });
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-stone-500">{hint}</p>
        {dirty && <Badge color="yellow">Unsaved changes</Badge>}
      </div>
      <JoditEditor
        value={text}
        config={joditConfig}
        onBlur={(c) => setText(c)}
        onChange={(c) => { latest.current = c; setDirty(c !== (initial || '')); }}
      />
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" disabled={!dirty} onClick={() => { setText(initial || ''); latest.current = initial || ''; setDirty(false); }}>Reset</Button>
        <Button loading={save.isPending} disabled={!dirty} onClick={() => save.mutate()}>Save changes</Button>
      </div>
    </Card>
  );
}

function ContactEditor() {
  const q = useQuery({ queryKey: ['support-contact'], queryFn: () => get('/support') });
  const [f, setF] = useState({ email: '', phone: '' });
  useEffect(() => { if (q.data?.data) setF({ email: q.data.data.email || '', phone: q.data.data.phone || '' }); }, [q.data]);
  const save = useAction(() => api.put('/admin/support', f), { success: 'Support contact saved', onSuccess: () => q.refetch() });
  return (
    <Card className="max-w-xl p-6">
      <p className="mb-5 text-sm text-stone-500">Contact details users see when they need help.</p>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <Input label="Support email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Input label="Support phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <div className="flex justify-end"><Button type="submit" loading={save.isPending}>Save contact</Button></div>
      </form>
    </Card>
  );
}

export default function Settings() {
  const [tab, setTab] = useState('privacyPolicy');
  const q = useQuery({ queryKey: ['settings'], queryFn: () => get('/settings') });
  const data = q.data?.data || {};
  const page = PAGES.find((p) => p.key === tab);
  return (
    <>
      <PageHeader title="Settings" subtitle="Legal pages and support information for the mobile app" />
      <Tabs value={tab} onChange={setTab} tabs={[...PAGES.map((p) => ({ key: p.key, label: p.label })), { key: 'contact', label: 'Support Contact' }]} />
      {q.isLoading ? <p className="text-stone-400">Loading…</p> : tab === 'contact' ? <ContactEditor /> : (
        <PageEditor key={tab} field={tab} hint={page.hint} initial={data[tab]} refetch={() => q.refetch()} />
      )}
    </>
  );
}
