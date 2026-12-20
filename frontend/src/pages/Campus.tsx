import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Clock, Search } from 'lucide-react';
import { api, type Building } from '../api';
import { PageTitle } from '../components/Layout';

const CAMPUS: [number, number] = [35.2281, 33.3152];
const CATEGORIES = [['', 'All'], ['faculty', 'Faculties'], ['library', 'Library'], ['health', 'Health'], ['dining', 'Dining'], ['sport', 'Sport'], ['admin', 'Offices'], ['housing', 'Housing']];
const pin = L.divIcon({ className: '', html: '<div style="width:18px;height:18px;border-radius:50%;background:#3b4fe6;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>', iconSize: [18, 18] });

export default function Campus() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (category) params.set('category', category);
    const timer = setTimeout(() => api<Building[]>(`/campus/buildings/?${params}`).then(setBuildings).catch(() => setBuildings([])), 200);
    return () => clearTimeout(timer);
  }, [query, category]);

  const located = buildings.filter((b) => b.latitude && b.longitude);

  return (
    <>
      <PageTitle title="Campus places" subtitle="Find faculties, services and their opening hours." />
      <div className="card mb-5 overflow-hidden">
        <MapContainer center={CAMPUS} zoom={16} scrollWheelZoom={false} className="h-72 w-full">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={CAMPUS} icon={pin}><Popup>Main campus</Popup></Marker>
          {located.map((b) => <Marker key={b.id} position={[Number(b.latitude), Number(b.longitude)]} icon={pin}><Popup>{b.name}</Popup></Marker>)}
        </MapContainer>
      </div>
      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input className="input pl-9" placeholder="Search a place…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search a place" /></div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(([value, label]) => (
            <button key={value} type="button" onClick={() => setCategory(value)} className={`rounded-full px-3 py-1.5 text-sm ${category === value ? 'bg-ink text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{label}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {buildings.map((b) => (
          <article key={b.id} className="card p-5">
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{b.category_label}</span>
            <h3 className="mt-3 font-semibold">{b.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{b.description}</p>
            {b.opening_hours && <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-600"><Clock className="h-3.5 w-3.5" />{b.opening_hours}</p>}
          </article>
        ))}
        {buildings.length === 0 && <p className="text-sm text-slate-500">No place matches your search.</p>}
      </div>
    </>
  );
}
