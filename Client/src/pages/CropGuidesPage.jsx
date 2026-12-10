import { Bug, Calendar, CloudRain, Droplets, IndianRupee, Search, Sprout } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import SafeImage from '../components/SafeImage';

export default function CropGuidesPage() {
  const [guides, setGuides] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    api.get('/crop-guides').then((res) => {
      const list = res.data.guides || [];
      setGuides(list);
      const paramCrop = searchParams.get('crop');
      const matched = paramCrop
        ? list.find((g) => g.name.toLowerCase() === paramCrop.toLowerCase())
        : list[0];
      setSelected(matched || list[0] || null);
    });
  }, [searchParams]);

  const filtered = guides.filter(
    (g) =>
      g.name.toLowerCase().includes(query.toLowerCase()) ||
      g.scientificName.toLowerCase().includes(query.toLowerCase()) ||
      g.season.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Crop Information Encyclopedia</h1>
          <p className="mt-1 text-sm text-slate-600">
            Agronomic blueprints: sowing calendars, optimal NPK/pH profiles, recommended fertilizers, and IPM pest controls.
          </p>
        </div>

        <search className="w-full sm:w-72">
          <label htmlFor="guide-search" className="visually-hidden">
            Search crop guides
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              id="guide-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Wheat, Rice, Kharif..."
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </search>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar Crop List */}
        <aside aria-label="Crop directory" className="space-y-2.5 lg:col-span-4">
          {filtered.map((g) => {
            const active = selected?._id === g._id;
            return (
              <button
                key={g._id}
                type="button"
                onClick={() => setSelected(g)}
                aria-current={active ? 'true' : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-emerald-700 bg-emerald-50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-emerald-300'
                }`}
              >
                <SafeImage
                  src={g.imageUrl}
                  alt={g.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900">{g.name}</p>
                  <p className="truncate text-xs italic text-slate-500">{g.scientificName}</p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-800">{g.season}</p>
                </div>
                <span className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-amber-950">
                  ₹{g.marketPricePerQuintal}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Detailed Crop Card */}
        <section className="lg:col-span-8">
          {selected ? (
            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="relative h-56 w-full">
                <SafeImage
                  src={selected.imageUrl}
                  alt={`${selected.name} crop field`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-emerald-950/90 via-emerald-950/30 to-transparent p-6 text-white">
                  <div>
                    <span className="rounded-full bg-amber-400 px-3 py-0.5 text-xs font-extrabold text-emerald-950">
                      {selected.cropType} · {selected.season}
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold">{selected.name}</h2>
                    <p className="text-sm italic text-emerald-200">{selected.scientificName}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6">
                <p className="text-sm leading-relaxed text-slate-700">{selected.description}</p>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl bg-stone-50 p-3.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <Calendar className="h-4 w-4" aria-hidden="true" /> Sowing & Harvest
                    </span>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {selected.sowingTime} → {selected.harvestTime}
                    </p>
                    <p className="text-xs text-slate-500">Duration: {selected.growthPeriod}</p>
                  </div>
                  <div className="rounded-xl bg-stone-50 p-3.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <CloudRain className="h-4 w-4" aria-hidden="true" /> Climate & Water
                    </span>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{selected.climate}</p>
                    <p className="text-xs text-slate-500">Water need: {selected.waterRequirementMm} mm</p>
                  </div>
                  <div className="rounded-xl bg-stone-50 p-3.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <IndianRupee className="h-4 w-4" aria-hidden="true" /> Reference Mandi Price
                    </span>
                    <p className="mt-1 text-sm font-extrabold text-slate-900">
                      ₹{selected.marketPricePerQuintal} / quintal
                    </p>
                    <p className="text-xs text-slate-500">Soil: {selected.soilType}</p>
                  </div>
                </div>

                {/* Optimal Soil Targets */}
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                    <Droplets className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Optimal Soil Calibration Targets
                  </h3>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-xs sm:grid-cols-5">
                    <div>
                      <span className="text-slate-600">pH Range</span>
                      <p className="font-bold text-slate-900">
                        {selected.optimalPh?.min} – {selected.optimalPh?.max}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-600">Moisture</span>
                      <p className="font-bold text-slate-900">
                        {selected.optimalMoisture?.min}% – {selected.optimalMoisture?.max}%
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-600">Target N</span>
                      <p className="font-bold text-slate-900">{selected.npkTarget?.n} kg/ha</p>
                    </div>
                    <div>
                      <span className="text-slate-600">Target P</span>
                      <p className="font-bold text-slate-900">{selected.npkTarget?.p} kg/ha</p>
                    </div>
                    <div>
                      <span className="text-slate-600">Target K</span>
                      <p className="font-bold text-slate-900">{selected.npkTarget?.k} kg/ha</p>
                    </div>
                  </div>
                </div>

                {/* Fertilizers & Pesticides */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Sprout className="h-4 w-4 text-emerald-700" aria-hidden="true" /> Recommended Fertilizers
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(selected.recommendedFertilizers || []).map((f) => (
                        <span key={f} className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Bug className="h-4 w-4 text-rose-700" aria-hidden="true" /> Recommended Crop Protection
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(selected.recommendedPesticides || []).map((p) => (
                        <span key={p} className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-900">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Common Pests */}
                {selected.commonPests?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Common Pests & IPM Protocols</h3>
                    <div className="mt-2.5 space-y-2.5">
                      {selected.commonPests.map((pest, i) => (
                        <div key={i} className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs">
                          <p className="font-bold text-slate-900">{pest.name}</p>
                          <p className="mt-1 text-slate-700">
                            <strong>Symptoms:</strong> {pest.symptoms}
                          </p>
                          <p className="mt-0.5 text-slate-700">
                            <strong>Prevention:</strong> {pest.prevention}
                          </p>
                          <p className="mt-0.5 text-emerald-900">
                            <strong>Treatment:</strong> {pest.treatment}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              Select a crop from the list to view full cultivation guidelines.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

