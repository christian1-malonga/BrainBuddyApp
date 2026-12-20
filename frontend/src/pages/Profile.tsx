import { useState, type FormEvent } from 'react';
import { api, type Student } from '../api';
import { useAuth } from '../auth';
import { PageTitle } from '../components/Layout';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ first_name: user!.first_name, last_name: user!.last_name, student_number: user!.student_number, faculty: user!.faculty, year: user!.year ?? '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' });
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    try {
      setUser(await api<Student>('/auth/me/', { method: 'PATCH', body: { ...form, year: form.year === '' ? null : Number(form.year) } }));
      setNotice({ ok: true, text: 'Profile saved.' });
    } catch (e) { setNotice({ ok: false, text: (e as Error).message }); }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api('/auth/password/', { method: 'POST', body: passwords });
      setPasswords({ current_password: '', new_password: '' });
      setNotice({ ok: true, text: 'Password updated.' });
    } catch (e) { setNotice({ ok: false, text: (e as Error).message }); }
  };

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <div><label className="label" htmlFor={key}>{label}</label><input id={key} type={type} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>
  );

  return (
    <>
      <PageTitle title="Profile" subtitle={user!.email} />
      {notice && <p role="status" className={`mb-5 rounded-xl px-4 py-2.5 text-sm ${notice.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{notice.text}</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={save} className="card grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Personal details</h2>
          {field('first_name', 'First name')}{field('last_name', 'Last name')}
          {field('student_number', 'Student number')}{field('year', 'Year of study', 'number')}
          <div className="sm:col-span-2">{field('faculty', 'Faculty')}</div>
          <button type="submit" className="btn-primary sm:col-span-2">Save changes</button>
        </form>
        <form onSubmit={changePassword} className="card grid h-fit gap-4 p-6">
          <h2 className="font-semibold">Change password</h2>
          <div><label className="label" htmlFor="cur">Current password</label><input id="cur" type="password" autoComplete="current-password" className="input" required value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })} /></div>
          <div><label className="label" htmlFor="new">New password</label><input id="new" type="password" autoComplete="new-password" minLength={8} className="input" required value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} /></div>
          <button type="submit" className="btn-primary">Update password</button>
        </form>
      </div>
    </>
  );
}
