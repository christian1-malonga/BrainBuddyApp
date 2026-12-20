import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import { ArrowLeft, CircleCheck, Circle } from 'lucide-react';
import { api, type Course } from '../api';

export default function CourseView() {
  const { slug } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [active, setActive] = useState(0);

  const load = () => api<Course>(`/learning/courses/${slug}/`).then(setCourse);
  useEffect(() => { void load(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!course?.lessons) return <p className="text-slate-400">Loading…</p>;
  const lesson = course.lessons[active];

  const toggle = async () => {
    await api(`/learning/lessons/${lesson.id}/complete/`, { method: lesson.completed ? 'DELETE' : 'POST' });
    await load();
    if (!lesson.completed && active < course.lessons!.length - 1) setActive(active + 1);
  };

  return (
    <>
      <Link to="/learning" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink"><ArrowLeft className="h-4 w-4" />All courses</Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold md:text-3xl">{course.title}</h1><p className="mt-1 text-slate-500">{course.summary}</p></div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">{course.progress}% complete</span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <ol className="card h-fit p-2">
          {course.lessons.map((l, i) => (
            <li key={l.id}>
              <button type="button" onClick={() => setActive(i)} className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm ${i === active ? 'bg-brand-50 font-semibold text-brand-700' : 'hover:bg-slate-50'}`}>
                {l.completed ? <CircleCheck className="h-4 w-4 shrink-0 text-emerald-500" /> : <Circle className="h-4 w-4 shrink-0 text-slate-300" />}
                <span className="flex-1">{l.title}</span><span className="text-xs text-slate-400">{l.minutes}′</span>
              </button>
            </li>
          ))}
        </ol>
        <article className="card p-6 md:p-8">
          <div className="prose-lesson"><Markdown>{lesson.content}</Markdown></div>
          <div className="mt-6 flex justify-between border-t border-slate-100 pt-5">
            <button type="button" className="btn-ghost" disabled={active === 0} onClick={() => setActive(active - 1)}>Previous</button>
            <button type="button" className="btn-primary" onClick={() => void toggle()}>{lesson.completed ? 'Mark as not done' : 'Mark as done'}</button>
          </div>
        </article>
      </div>
    </>
  );
}
