import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Brain, Bus, GraduationCap, LayoutDashboard, LogOut, MapPin, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../auth';
import { AssistantPanel } from './AssistantPanel';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transport', label: 'Transportation', icon: Bus },
  { to: '/campus', label: 'Campus places', icon: MapPin },
  { to: '/learning', label: 'E-learning', icon: GraduationCap },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
          <Icon className="h-4.5 w-4.5" />{label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-slate-200 bg-white p-5 md:sticky md:top-0 md:flex md:h-screen md:w-auto ${open ? 'flex' : 'hidden'}`}>
        <div className="mb-8 flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white"><Brain className="h-5 w-5" /></span>
          <div><p className="font-bold leading-tight">BrainBuddy</p><p className="text-xs text-slate-500">Smart campus companion</p></div>
        </div>
        {nav}
        <div className="mt-auto border-t border-slate-100 pt-4">
          <p className="truncate text-sm font-semibold">{user?.first_name} {user?.last_name}</p>
          <p className="mb-3 truncate text-xs text-slate-500">{user?.email}</p>
          <button type="button" className="btn-ghost w-full justify-start px-3" onClick={logout}><LogOut className="h-4 w-4" />Sign out</button>
        </div>
      </aside>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-900/30 md:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur md:hidden">
          <button type="button" className="btn-ghost px-2" aria-label="Open menu" onClick={() => setOpen(true)}>{open ? <X /> : <Menu />}</button>
          <span className="font-bold">BrainBuddy</span><span className="w-9" />
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8"><Outlet /></main>
      </div>
      <AssistantPanel />
    </div>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-slate-500">{subtitle}</p>}
    </div>
  );
}
