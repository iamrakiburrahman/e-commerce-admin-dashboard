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

// international format: the app builds the WhatsApp and dialler links from it
const phoneError = (value) => {
  const text = value.trim();
  if (!text) return '';
  if (/[^\d+\s()-]/.test(text)) return 'Use digits only, with the country code.';
  const digits = text.replace(/\D/g, '');
  if (digits.startsWith('0')) return 'Start with the country code, for example +252.';
  return digits.length < 8 || digits.length > 15 ? 'Enter the full number with the country code.' : '';
};

function ContactEditor() {
  const q = useQuery({ queryKey: ['support-contact'], queryFn: () => get('/support') });
  const [f, setF] = useState({ whatsapp: '', phone: '' });
  useEffect(() => { if (q.data?.data) setF({ whatsapp: q.data.data.whatsapp || '', phone: q.data.data.phone || '' }); }, [q.data]);
  const clean = (value) => { const digits = value.replace(/\D/g, ''); return digits && `+${digits}`; };
  const save = useAction(() => api.put('/admin/support', { whatsapp: clean(f.whatsapp), phone: clean(f.phone) }), { success: 'Support contact saved', onSuccess: () => q.refetch() });
  const errors = { whatsapp: phoneError(f.whatsapp), phone: phoneError(f.phone) };
  return (
    <Card className="max-w-xl p-6">
      <p className="mb-5 text-sm text-stone-500">The app opens these numbers from the WhatsApp and Call us buttons. Include the country code, for example +252 61 1234567.</p>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!errors.whatsapp && !errors.phone) save.mutate(); }}>
        {[['whatsapp', 'WhatsApp number'], ['phone', 'Call number']].map(([key, label]) => (
          <div key={key}>
            <Input label={label} type="tel" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
            {errors[key] && <p className="mt-1 text-sm text-red-600">{errors[key]}</p>}
          </div>
        ))}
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
