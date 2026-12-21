import { NavLink, Outlet, Navigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Package, ReceiptText, Tags, Image, Flag, MessageSquare, ShieldCheck, LogOut,
  Settings, PlaySquare, MessagesSquare, Bell, UserCircle, ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Avatar } from './ui';

const groups = [
  { title: 'Main', items: [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/users', label: 'Users', icon: Users },
    { to: '/products', label: 'Products', icon: Package },
    { to: '/orders', label: 'Transactions', icon: ReceiptText },
  ] },
  { title: 'Content', items: [
    { to: '/categories', label: 'Categories', icon: Tags },
    { to: '/banners', label: 'Banners', icon: Image },
    { to: '/tutorials', label: 'Tutorials', icon: PlaySquare },
    { to: '/notifications', label: 'Notifications', icon: Bell },
  ] },
  { title: 'Support', items: [
    { to: '/chats', label: 'Chats', icon: MessagesSquare },
    { to: '/reports', label: 'Reports', icon: Flag },
    { to: '/feedback', label: 'Feedback', icon: MessageSquare },
  ] },
  { title: 'System', items: [
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/admins', label: 'Admins', icon: ShieldCheck, superOnly: true },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
  ] },
];

const linkCls = ({ isActive }) =>
  `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-orange-50 text-orange-700' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const visible = groups.map((g) => ({ ...g, items: g.items.filter((i) => !i.superOnly || user.role === 'SUPER_ADMIN') }));

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-stone-200 bg-white md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-stone-200 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white"><ShoppingBag size={17} /></span>
          <div className="leading-tight"><div className="text-sm font-semibold text-stone-900">Store Admin</div><div className="text-[11px] text-stone-400">Management console</div></div>
        </div>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {visible.map((g) => (
            <div key={g.title}>
              <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-400">{g.title}</div>
              <div className="space-y-0.5">
                {g.items.map((l) => (
                  <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
                    <l.icon size={17} /> {l.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-3 border-t border-stone-200 p-4">
          <Avatar src={user.image} name={user.name} size={36} />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-medium text-stone-900">{user.name}</div>
            <div className="text-xs text-stone-400">{user.role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'}</div>
          </div>
          <button onClick={logout} title="Logout" className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"><LogOut size={17} /></button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
          {visible.flatMap((g) => g.items).map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) => `whitespace-nowrap rounded-full border px-3 py-1 text-sm ${isActive ? 'border-orange-600 bg-orange-600 text-white' : 'border-stone-300 bg-white'}`}>
              {l.label}
            </NavLink>
          ))}
          <button onClick={logout} className="rounded-full border border-stone-300 bg-white px-3 py-1 text-sm">Logout</button>
        </div>
        <div className="mx-auto max-w-7xl"><Outlet /></div>
      </main>
    </div>
  );
}
