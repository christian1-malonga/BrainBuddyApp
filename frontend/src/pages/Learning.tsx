import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock } from 'lucide-react';
import { api, type Course } from '../api';
import { PageTitle } from '../components/Layout';

export default function Learning() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  useEffect(() => { api<Course[]>('/learning/courses/').then(setCourses).catch(() => setCourses([])); }, []);

  return (
    <>
      <PageTitle title="E-learning" subtitle="Short, practical courses. Your progress is saved automatically." />
      {courses === null ? <p className="text-slate-400">Loading…</p> : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link key={course.id} to={`/learning/${course.slug}`} className="card flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-500">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{course.category}</p>
              <h2 className="mt-2 text-lg font-bold">{course.title}</h2>
              <p className="mt-2 flex-1 text-sm text-slate-500">{course.summary}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{course.lesson_count} lessons</span>
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{course.minutes} min</span>
                <span className="capitalize">{course.level}</span>
              </div>
              {course.enrolled && (
                <div className="mt-4"><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${course.progress}%` }} /></div><p className="mt-1 text-xs text-slate-500">{course.progress}% complete</p></div>
              )}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
