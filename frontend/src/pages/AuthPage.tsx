import { useState, type FormEvent } from 'react';
import { Brain, Bus, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../auth';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600 p-12 text-white lg:flex">
        <div className="flex items-center gap-3"><Brain className="h-8 w-8" /><span className="text-xl font-bold">BrainBuddy</span></div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">Your whole campus,<br />in one place.</h1>
          <ul className="mt-8 space-y-4 text-brand-50">
            <li className="flex items-center gap-3"><Bus className="h-5 w-5" />Live bus timetables and the next departures</li>
            <li className="flex items-center gap-3"><GraduationCap className="h-5 w-5" />Short courses with progress tracking</li>
            <li className="flex items-center gap-3"><Sparkles className="h-5 w-5" />An assistant that answers from real campus data</li>
          </ul>
        </div>
        <p className="text-sm text-brand-100">Built for students in Northern Cyprus.</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <h2 className="text-2xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mb-6 mt-1 text-sm text-slate-500">{mode === 'login' ? 'Sign in with your student email.' : 'It takes less than a minute.'}</p>
          {mode === 'register' && (
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="first">First name</label><input id="first" className="input" required value={form.first_name} onChange={set('first_name')} /></div>
              <div><label className="label" htmlFor="last">Last name</label><input id="last" className="input" required value={form.last_name} onChange={set('last_name')} /></div>
            </div>
          )}
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input mb-4" required value={form.email} onChange={set('email')} />
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} className="input" required value={form.password} onChange={set('password')} />
          {mode === 'register' && <p className="mt-1.5 text-xs text-slate-500">At least 8 characters, not only numbers.</p>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button type="submit" className="btn-primary mt-6 w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
            <button type="button" className="font-semibold text-brand-600 hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}
