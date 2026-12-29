import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { Send, Paperclip, Plus, Search, Trash2, X, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { get, imgUrl, FILE_URL, errMsg } from '../lib/api';
import { useAction, api } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { Card, PageHeader, Avatar, Button, Modal, Confirm, SearchBox } from '../components/ui';

const timeLabel = (d) => {
  const dt = new Date(d);
  const today = new Date();
  return dt.toDateString() === today.toDateString()
    ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
const preview = (m) => (!m ? 'No messages yet' : m.isDeleted ? 'Message deleted' : m.text || (m.image ? '📷 Photo' : ''));

function NewChat({ open, onClose, onCreated }) {
  const [term, setTerm] = useState('');
  const users = useQuery({ queryKey: ['chat-users', term], queryFn: () => get('/admin/users-managments', { limit: 20, ...(term ? { searchTerm: term } : {}) }), enabled: open });
  const start = useAction((id) => api.post('/chat/create-chat', { participant: id }), { success: 'Chat ready', onSuccess: (res) => { onCreated(res.data.data._id); onClose(); } });
  return (
    <Modal open={open} onClose={onClose} size="sm" title="Start a new chat" subtitle="Pick a user to message">
      <div className="mb-3"><SearchBox onChange={setTerm} placeholder="Search users…" /></div>
      <ul className="max-h-72 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200">
        {(users.data?.data || []).map((u) => (
          <li key={u._id}>
            <button onClick={() => start.mutate(u._id)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-orange-50/50">
              <Avatar src={u.image} name={u.name} /><div className="min-w-0 leading-tight"><div className="truncate text-sm font-medium text-stone-900">{u.name}</div><div className="truncate text-xs text-stone-500">{u.email || u.contactNumber}</div></div>
            </button>
          </li>
        ))}
        {!users.isLoading && !users.data?.data?.length && <li className="p-6 text-center text-sm text-stone-400">No users found</li>}
      </ul>
    </Modal>
  );
}

export default function Chats() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [newChat, setNewChat] = useState(false);
  const [delChat, setDelChat] = useState(false);
  const [delMsg, setDelMsg] = useState(null);
  const bottom = useRef(null);

  const chats = useQuery({ queryKey: ['chats', search], queryFn: () => get('/chat', search ? { searchTerm: search } : {}), refetchInterval: 8000 });
  const list = chats.data?.data?.data || [];
  const active = list.find((c) => c._id === activeId);
  const other = active?.participants?.[0];

  const msgs = useQuery({ queryKey: ['messages', activeId], queryFn: () => get(`/messages/${activeId}`, { limit: 100 }), enabled: !!activeId, refetchInterval: 4000 });
  const messages = useMemo(() => [...(msgs.data?.data || [])].reverse(), [msgs.data]);

  // real-time: refresh when the server pushes a new message / chat
  useEffect(() => {
    if (!user?.id) return;
    const s = io(FILE_URL, {
      transports: ['websocket', 'polling'],
      // the server only pushes a user's events to their own signed-in sockets
      auth: (cb) => cb({ token: localStorage.getItem('accessToken') }),
    });
    const refresh = () => { qc.invalidateQueries({ queryKey: ['chats'] }); qc.invalidateQueries({ queryKey: ['messages'] }); };
    [`newMessage::${user.id}`, `newChat::${user.id}`, `chatDeletedForUser::${user.id}`].forEach((e) => s.on(e, refresh));
    return () => s.disconnect();
  }, [user?.id, qc]);

  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [messages.length, activeId]);
  useEffect(() => { if (activeId) api.patch(`/chat/mark-chat-as-read/${activeId}`).then(() => qc.invalidateQueries({ queryKey: ['chats'] })).catch(() => {}); }, [activeId, messages.length]);

  const send = useAction(() => {
    const fd = new FormData();
    fd.append('data', JSON.stringify({ ...(text.trim() ? { text: text.trim() } : {}), type: file ? 'image' : 'text' }));
    if (file) fd.append('image', file);
    return api.post(`/messages/send-message/${activeId}`, fd);
  }, { success: 'Sent', onSuccess: () => { setText(''); setFile(null); qc.invalidateQueries({ queryKey: ['messages', activeId] }); qc.invalidateQueries({ queryKey: ['chats'] }); } });
  const canSend = !!activeId && (text.trim() || file);
  const submit = (e) => { e.preventDefault(); if (canSend && !send.isPending) send.mutate(); };

  const removeChat = useAction(() => api.delete(`/chat/delete/${activeId}`), { success: 'Chat deleted', invalidate: ['chats'], onSuccess: () => { setDelChat(false); setActiveId(null); } });
  const removeMsg = useAction(() => api.delete(`/messages/delete/${delMsg._id}`), { success: 'Message deleted', invalidate: ['messages'], onSuccess: () => setDelMsg(null) });

  return (
    <>
      <PageHeader title="Chats" subtitle="Talk to users in real time">
        <Button onClick={() => setNewChat(true)}><Plus size={16} /> New chat</Button>
      </PageHeader>
      <Card className="flex h-[calc(100vh-190px)] min-h-[480px] overflow-hidden">
        {/* conversation list */}
        <div className="flex w-80 shrink-0 flex-col border-r border-stone-200">
          <div className="border-b border-stone-200 p-3"><div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-stone-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats…" className="h-9 w-full rounded-lg border border-stone-300 pl-9 pr-3 text-sm outline-none focus:border-orange-500" /></div></div>
          <div className="flex-1 overflow-y-auto">
            {chats.isLoading ? <p className="p-6 text-center text-sm text-stone-400">Loading…</p> : !list.length ? (
              <p className="p-6 text-center text-sm text-stone-400">No conversations yet.<br />Start one with “New chat”.</p>
            ) : list.map((c) => {
              const o = c.participants?.[0];
              const unread = !c.isRead && c.lastMessage && c.lastMessage.sender !== user.id;
              return (
                <button key={c._id} onClick={() => setActiveId(c._id)}
                  className={`flex w-full items-center gap-3 border-b border-stone-100 px-4 py-3 text-left transition ${c._id === activeId ? 'bg-orange-50' : 'hover:bg-stone-50'}`}>
                  <Avatar src={o?.image} name={o?.name} size={40} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-2"><span className={`truncate text-sm ${unread ? 'font-semibold text-stone-900' : 'font-medium text-stone-800'}`}>{o?.name || 'Unknown user'}</span>
                      <span className="shrink-0 text-[11px] text-stone-400">{c.lastMessage && timeLabel(c.lastMessage.createdAt)}</span></div>
                    <div className="mt-0.5 flex items-center justify-between gap-2"><span className={`truncate text-xs ${unread ? 'text-stone-700' : 'text-stone-500'}`}>{preview(c.lastMessage)}</span>
                      {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-orange-600" />}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* conversation */}
        <div className="flex min-w-0 flex-1 flex-col bg-stone-50/50">
          {!active ? (
            <div className="flex flex-1 flex-col items-center justify-center text-stone-400"><MessageSquare size={40} className="mb-3 text-stone-300" /><p className="text-sm">Select a conversation to start messaging</p></div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-3">
                <div className="flex items-center gap-3"><Avatar src={other?.image} name={other?.name} size={38} /><div className="leading-tight"><div className="text-sm font-semibold text-stone-900">{other?.name}</div><div className="text-xs text-stone-500">{other?.email}</div></div></div>
                <button onClick={() => setDelChat(true)} className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"><Trash2 size={14} /> Delete chat</button>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                {msgs.isLoading && <p className="text-center text-sm text-stone-400">Loading…</p>}
                {!msgs.isLoading && !messages.length && <p className="pt-10 text-center text-sm text-stone-400">No messages yet. Say hello 👋</p>}
                {messages.map((m) => {
                  const mine = (m.sender?._id || m.sender) === user.id;
                  return (
                    <div key={m._id} className={`group flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex max-w-[70%] items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
                        <div className={`rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? 'rounded-br-sm bg-orange-600 text-white' : 'rounded-bl-sm border border-stone-200 bg-white text-stone-800'}`}>
                          {m.image && !m.isDeleted && <a href={imgUrl(m.image)} target="_blank" rel="noreferrer"><img src={imgUrl(m.image)} className="mb-1.5 max-h-56 rounded-lg" /></a>}
                          {m.isDeleted ? <em className="opacity-70">This message was deleted</em> : m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                          <div className={`mt-1 text-[10px] ${mine ? 'text-orange-100' : 'text-stone-400'}`}>{timeLabel(m.createdAt)}</div>
                        </div>
                        {mine && !m.isDeleted && <button onClick={() => setDelMsg(m)} title="Delete message" className="mb-1 hidden rounded p-1 text-stone-400 hover:bg-red-50 hover:text-red-600 group-hover:block"><Trash2 size={14} /></button>}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottom} />
              </div>
              <form onSubmit={submit} className="border-t border-stone-200 bg-white p-3">
                {file && <div className="mb-2 flex items-center gap-2 rounded-lg bg-stone-100 px-3 py-1.5 text-xs text-stone-600"><img src={URL.createObjectURL(file)} className="h-8 w-8 rounded object-cover" /><span className="truncate">{file.name}</span><button type="button" onClick={() => setFile(null)} className="ml-auto text-stone-400 hover:text-stone-700"><X size={14} /></button></div>}
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer rounded-lg p-2 text-stone-500 hover:bg-stone-100"><Paperclip size={18} /><input type="file" accept="image/*" hidden onChange={(e) => { setFile(e.target.files[0] || null); e.target.value = ''; }} /></label>
                  <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" className="h-10 flex-1 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100" />
                  <Button type="submit" disabled={!canSend} loading={send.isPending} className="h-10"><Send size={16} /> Send</Button>
                </div>
              </form>
            </>
          )}
        </div>
      </Card>

      <NewChat open={newChat} onClose={() => setNewChat(false)} onCreated={(id) => { setActiveId(id); qc.invalidateQueries({ queryKey: ['chats'] }); }} />
      <Confirm open={delChat} onClose={() => setDelChat(false)} loading={removeChat.isPending} onConfirm={() => removeChat.mutate()} text={`Delete your conversation with ${other?.name || 'this user'}? It will be removed from your inbox.`} confirmLabel="Delete chat" />
      <Confirm open={!!delMsg} onClose={() => setDelMsg(null)} loading={removeMsg.isPending} onConfirm={() => removeMsg.mutate()} text="Delete this message?" confirmLabel="Delete message" />
    </>
  );
}
