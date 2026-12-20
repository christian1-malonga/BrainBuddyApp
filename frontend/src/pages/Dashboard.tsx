import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bus, Clock, GraduationCap, MapPin } from 'lucide-react';
import { api, type Course, type Departure } from '../api';
import { useAuth } from '../auth';
import { PageTitle } from '../components/Layout';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function Dashboard() {
  const { user } = useAuth();
  const [departures, setDepartures] = useState<Departure[] | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    api<Departure[]>('/campus/next-departures/').then(setDepartures).catch(() => setDepartures([]));
    api<Course[]>('/learning/courses/').then(setCourses).catch(() => setCourses([]));
  }, []);

  const enrolled = courses.filter((c) => c.enrolled);

  return (
    <>
      <PageTitle title={`${greeting()}, ${user?.first_name} 👋`} subtitle="Here is what's happening on campus today." />
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold"><Bus className="h-5 w-5 text-brand-600" />Next buses from campus</h2>
            <Link to="/transport" className="text-sm font-semibold text-brand-600 hover:underline">All timetables</Link>
          </div>
          {departures === null ? <p className="text-sm text-slate-400">Loading…</p> : departures.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No more departures today. See you tomorrow!</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {departures.map((d, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="flex-1 text-sm">{d.route}</span>
                  <span className="flex items-center gap-1.5 font-mono text-sm font-semibold"><Clock className="h-3.5 w-3.5 text-slate-400" />{d.time}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 font-semibold"><GraduationCap className="h-5 w-5 text-brand-600" />My learning</h2>
          {enrolled.length === 0 ? (
            <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-700">
              You haven't started a course yet.
              <Link to="/learning" className="mt-2 flex items-center gap-1 font-semibold hover:underline">Browse courses <ArrowRight className="h-4 w-4" /></Link>
            </div>
          ) : enrolled.map((course) => (
            <Link key={course.id} to={`/learning/${course.slug}`} className="mb-3 block rounded-xl border border-slate-100 p-3 hover:border-brand-500">
              <p className="text-sm font-semibold">{course.title}</p>
              <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${course.progress}%` }} /></div>
              <p className="mt-1 text-xs text-slate-500">{course.progress}% complete</p>
            </Link>
          ))}
        </section>
        <Link to="/campus" className="card flex items-center gap-4 p-5 transition hover:border-brand-500 lg:col-span-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><MapPin /></span>
          <div className="flex-1"><p className="font-semibold">Find a place on campus</p><p className="text-sm text-slate-500">Libraries, faculties, health centre, cafeteria and opening hours.</p></div>
          <ArrowRight className="text-slate-400" />
        </Link>
      </div>
    </>
  );
}
