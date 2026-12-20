import { useEffect, useMemo, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { api, type BusRoute } from '../api';
import { PageTitle } from '../components/Layout';

const DAYS = [['weekday', 'Mon – Fri'], ['saturday', 'Saturday'], ['sunday', 'Sunday']] as const;
type Day = (typeof DAYS)[number][0];
const today = (): Day => { const d = new Date().getDay(); return d === 6 ? 'saturday' : d === 0 ? 'sunday' : 'weekday'; };
const nowHHMM = () => new Date().toTimeString().slice(0, 5);

export default function Transport() {
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [day, setDay] = useState<Day>(today());

  useEffect(() => { api<BusRoute[]>('/campus/bus-routes/').then((data) => { setRoutes(data); setSelected(data[0]?.id ?? null); }).catch(() => setRoutes([])); }, []);
  const route = useMemo(() => routes.find((r) => r.id === selected), [routes, selected]);
  const next = route && day === today() ? route.schedule[day].find((t) => t >= nowHHMM()) : undefined;

  return (
    <>
      <PageTitle title="Transportation" subtitle="Campus bus routes, stops and timetables." />
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="card h-fit p-2">
          {routes.map((r) => (
            <button key={r.id} type="button" onClick={() => setSelected(r.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${r.id === selected ? 'bg-brand-50 font-semibold text-brand-700' : 'hover:bg-slate-50'}`}>
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: r.color }} />{r.name.replace('Campus - ', '')}
            </button>
          ))}
        </div>
        {route && (
          <div className="space-y-5">
            <section className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="text-xl font-bold">{route.name}</h2><p className="text-sm text-slate-500">{route.kind} · {route.stops.length} stops</p></div>
                {next && <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">Next departure {next}</span>}
              </div>
              <div className="mt-5 flex gap-2">
                {DAYS.map(([key, label]) => (
                  <button key={key} type="button" onClick={() => setDay(key)} className={`rounded-full px-3 py-1.5 text-sm ${day === key ? 'bg-ink text-white' : 'bg-slate-100 text-slate-600'}`}>{label}</button>
                ))}
              </div>
              {route.schedule[day].length === 0 ? <p className="mt-4 text-sm text-slate-500">No service on this day.</p> : (
                <div className="mt-4 flex flex-wrap gap-2">
                  {route.schedule[day].map((t) => (
                    <span key={t} className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-sm ${t === next ? 'bg-brand-600 text-white' : 'bg-slate-100'}`}><Clock className="h-3 w-3 opacity-60" />{t}</span>
                  ))}
                </div>
              )}
            </section>
            <section className="card p-5">
              <h3 className="mb-4 font-semibold">Stops</h3>
              <ol className="relative ml-2 border-l-2" style={{ borderColor: route.color }}>
                {route.stops.map((stop, i) => (
                  <li key={i} className="mb-3 ml-4 flex items-center gap-2 text-sm">
                    <span className="absolute -left-[7px] h-3 w-3 rounded-full border-2 bg-white" style={{ borderColor: route.color }} />
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />{stop}
                  </li>
                ))}
              </ol>
              {route.map_url && <a href={route.map_url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-600 hover:underline">Official route map ↗</a>}
            </section>
          </div>
        )}
      </div>
    </>
  );
}
