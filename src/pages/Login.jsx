import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../lib/auth';
import { errMsg } from '../lib/api';
import { Button, Input } from '../components/ui';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(f.email, f.password);
      nav('/');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-stone-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600"><ShoppingBag size={19} /></span><span className="font-semibold">Store Admin</span></div>
        <div>
          <h2 className="text-3xl font-semibold leading-tight">Run your marketplace<br />from one place.</h2>
          <p className="mt-3 max-w-sm text-stone-400">Manage users, listings, transactions and content with a single secure console.</p>
        </div>
        <p className="text-xs text-stone-500">© {new Date().getFullYear()} Store Admin</p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-white p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Welcome back</h1>
            <p className="mt-1 text-sm text-stone-500">Sign in with your admin account.</p>
          </div>
          <Input label="Email" type="text" required autoFocus placeholder="Enter your email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <div>
            <Input label="Password" type="password" required placeholder="Enter your password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <div className="mt-2 text-right"><Link to="/forgot-password" className="text-sm font-medium text-orange-600 hover:underline">Forgot password?</Link></div>
          </div>
          <Button type="submit" loading={loading} className="h-10 w-full">Sign in</Button>
        </form>
      </div>
    </div>
  );
}
