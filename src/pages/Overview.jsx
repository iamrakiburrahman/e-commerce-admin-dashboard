import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Package, CheckCircle2, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { get } from '../lib/api';
import { Card, PageHeader, StatCard, money, FilterSelect } from '../components/ui';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];


export default function Overview() {
  const [filter, setFilter] = useState('allTime');
  const [year, setYear] = useState(new Date().getFullYear());

  const stats = useQuery({ queryKey: ['stats', filter], queryFn: () => get('/admin/dashboard', { filter }) });
  const revenue = useQuery({ queryKey: ['revenue', year], queryFn: () => get('/admin/dashboard/revenue', { year }) });
  const users = useQuery({ queryKey: ['userAnalytics', year], queryFn: () => get('/admin/users-managments/user-analytics', { year }) });
  const products = useQuery({ queryKey: ['productStats', year], queryFn: () => get('/admin/product-managments/product-stats', { year }) });
  const topCat = useQuery({ queryKey: ['topCat'], queryFn: () => get('/admin/product-managments/top-category') });

  const s = stats.data?.data;
  const revData = (revenue.data?.data || []).map((r) => ({ name: r.month.slice(0, 3), revenue: r.totalRevenue }));
  // API returns either all 12 month names (no data) or only the months that have data -> normalise to 12 months
  const monthIdx = (m) => (typeof m === 'number' ? m - 1 : MONTHS.findIndex((x) => String(m).toLowerCase().startsWith(x.toLowerCase())));
  const toYear = (rows, map) => {
    const out = MONTHS.map((name) => ({ name, ...map({}) }));
    (rows || []).forEach((r) => { const i = monthIdx(r.month); if (i >= 0) Object.assign(out[i], map(r)); });
    return out;
  };
  const userData = toYear(users.data?.data, (r) => ({ users: r.count || 0 }));
  const prodData = toYear(products.data?.data, (r) => ({ Listed: r.availableCount || 0, Sold: r.soldCount || 0 }));
  const cats = Array.isArray(topCat.data?.data) ? topCat.data.data : [];

  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

  return (
    <>
      <PageHeader title="Overview" subtitle="Platform performance at a glance">
        <FilterSelect value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="allTime">All time</option>
          <option value="thisYear">This year</option>
          <option value="thisMonth">This month</option>
        </FilterSelect>
        <FilterSelect value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {years.map((y) => <option key={y}>{y}</option>)}
        </FilterSelect>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={s?.totalUsers} icon={Users} />
        <StatCard label="Active Listings" value={s?.totalActiveListing} icon={Package} />
        <StatCard label="Sold Listings" value={s?.totalSoldListing} icon={CheckCircle2} />
        <StatCard label="Total Revenue" value={s && money(s.totalRevenue)} icon={DollarSign} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-stone-800">Revenue ({year})</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={revData}><CartesianGrid stroke="#e7e5e4" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12, fill: '#78716c' }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 12, fill: '#78716c' }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="revenue" fill="#ea580c" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-stone-800">New Users ({year})</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={userData}><CartesianGrid stroke="#e7e5e4" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12, fill: '#78716c' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#78716c' }} axisLine={false} tickLine={false} /><Tooltip /><Line dataKey="users" stroke="#ea580c" strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-stone-800">Products ({year})</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={prodData}><CartesianGrid stroke="#e7e5e4" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12, fill: '#78716c' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#78716c' }} axisLine={false} tickLine={false} /><Tooltip /><Legend /><Bar dataKey="Listed" fill="#ea580c" /><Bar dataKey="Sold" fill="#a8a29e" /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-stone-800">Top Categories</h3>
          {!cats.length ? <p className="text-sm text-stone-400">No data</p> : (
            <ul className="space-y-2 text-sm">
              {cats.map((c, i) => (
                <li key={i} className="flex justify-between border-b border-stone-100 pb-2">
                  <span>{c.category || c._id || c.name}</span>
                  <span className="font-medium">{c.count ?? c.total ?? c.percentage}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
