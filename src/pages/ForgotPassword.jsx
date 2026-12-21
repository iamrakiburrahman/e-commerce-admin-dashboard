import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../lib/api';
import { Button, Input } from '../components/ui';

// Step 1: email -> OTP mail, Step 2: enter OTP, Step 3: new password
export default function ForgotPassword() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState('');
  const [pw, setPw] = useState({ newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const run = (fn) => async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await fn(); } catch (err) { toast.error(errMsg(err)); } finally { setLoading(false); }
  };

  const sendCode = run(async () => {
    await api.post('/auth/forget-password', { emailOrPhone: email.trim() });
    toast.success('A 4-digit code was sent to your email');
    setStep(2);
  });

  const verify = run(async () => {
    const { data } = await api.post('/auth/verify-phone', { emailOrPhone: email.trim(), oneTimeCode: otp.trim() });
    if (!data?.data?.verifyToken) throw new Error('Could not verify this account for a password reset');
    setToken(data.data.verifyToken);
    setStep(3);
  });

  const reset = run(async () => {
    if (pw.newPassword !== pw.confirmPassword) throw new Error('Passwords do not match');
    await api.post('/auth/reset-password', pw, { headers: { resetToken: token } });
    toast.success('Password updated. Please sign in.');
    nav('/login');
  });

  const titles = {
    1: ['Forgot password?', "Enter your admin email and we'll send you a verification code."],
    2: ['Check your email', `Enter the 4-digit code we sent to ${email}.`],
    3: ['Set a new password', 'Choose a strong password for your account.'],
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 p-6">
      <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
        <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600 text-white"><ShoppingBag size={20} /></span>
        <h1 className="text-xl font-semibold text-stone-900">{titles[step][0]}</h1>
        <p className="mt-1 mb-5 text-sm text-stone-500">{titles[step][1]}</p>

        {step === 1 && (
          <form onSubmit={sendCode} className="space-y-4">
            <Input label="Email" type="email" required autoFocus placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit" loading={loading} className="h-10 w-full">Send code</Button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={verify} className="space-y-4">
            <Input label="Verification code" inputMode="numeric" maxLength={4} required autoFocus placeholder="4-digit code" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
            <Button type="submit" loading={loading} className="h-10 w-full">Verify</Button>
            <button type="button" onClick={sendCode} className="w-full text-center text-sm text-orange-600 hover:underline">Resend code</button>
          </form>
        )}
        {step === 3 && (
          <form onSubmit={reset} className="space-y-4">
            <Input label="New password" type="password" required minLength={6} autoFocus placeholder="Enter new password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            <Input label="Confirm password" type="password" required placeholder="Re-enter new password" value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} />
            <Button type="submit" loading={loading} className="h-10 w-full">Update password</Button>
          </form>
        )}

        <Link to="/login" className="mt-5 flex items-center justify-center gap-1.5 text-sm text-stone-500 hover:text-stone-800"><ArrowLeft size={14} /> Back to sign in</Link>
      </div>
    </div>
  );
}
