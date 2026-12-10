import { CheckCircle2, Droplets, FlaskConical, IndianRupee, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';

export default function SoilLabPage() {
  const [farms, setFarms] = useState([]);
  const [guides, setGuides] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    farm: '',
    cropName: 'Rice',
    ph: '6.3',
    moisture: '46',
    nitrogen: '68',
    phosphorus: '34',
    potassium: '40',
    organicCarbon: '0.68',
    precipitationMm: '0',
    temperature: '31',
    humidity: '54',
  });

  const loadAll = () => {
    Promise.all([api.get('/farms'), api.get('/crop-guides'), api.get('/soil-reports')])
      .then(([fRes, gRes, sRes]) => {
        const farmList = fRes.data.farms || [];
        const guideList = gRes.data.guides || [];
        const repList = sRes.data.reports || [];
        setFarms(farmList);
        setGuides(guideList);
        setReports(repList);
        if (farmList.length > 0 && !form.farm) {
          setForm((prev) => ({ ...prev, farm: farmList[0]._id }));
        }
        if (repList.length > 0 && !selectedReport) {
          setSelectedReport(repList[0]);
        }
      })
      .catch(() => toast.error('Failed to load soil laboratory data'));
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!form.farm) {
      toast.error('Please register a farm first');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/soil-reports', form);
      setReports((prev) => [data.report, ...prev]);
      setSelectedReport(data.report);
      toast.success(`Soil Health Index computed: ${data.report.soilHealthScore}/100 (${data.report.grade})`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Soil analysis failed');
    } finally {
      setSubmitting(false);
    }
  };

  const gradeBadge = (grade) => {
    if (grade === 'Optimal') return 'bg-emerald-100 text-emerald-900';
    if (grade === 'Good') return 'bg-teal-100 text-teal-900';
    if (grade === 'Moderate') return 'bg-amber-100 text-amber-950';
    return 'bg-rose-100 text-rose-900';
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Domain Innovation #1 · Precision Agro-Advisory Engine
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Soil Health, NPK Fertilizer & Weather-Aware Irrigation Lab
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter field soil test readings to generate an authoritative 0–100 Soil Health Index, exact kg/acre Urea/DAP/MOP prescriptions, smart drip schedules, and crop ROI projections.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <section aria-labelledby="soil-form-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 id="soil-form-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <FlaskConical className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            Run New Soil & Irrigation Diagnostic
          </h2>

          <form onSubmit={handleAnalyze} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="soil-farm" className="block text-xs font-bold text-slate-700">
                Select Farm *
              </label>
              <select
                id="soil-farm"
                required
                value={form.farm}
                onChange={(e) => setForm({ ...form, farm: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {farms.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name} ({f.areaSize} acres · {f.soilType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="soil-crop" className="block text-xs font-bold text-slate-700">
                Target Crop *
              </label>
              <select
                id="soil-crop"
                required
                value={form.cropName}
                onChange={(e) => setForm({ ...form, cropName: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {guides.map((g) => (
                  <option key={g._id} value={g.name}>
                    {g.name} (Ideal pH {g.optimalPh?.min}–{g.optimalPh?.max})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="soil-ph" className="block text-xs font-bold text-slate-700">
                  Soil pH (3.0–10.0)
                </label>
                <input
                  id="soil-ph"
                  type="number"
                  step="0.1"
                  min="3"
                  max="10"
                  required
                  value={form.ph}
                  onChange={(e) => setForm({ ...form, ph: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="soil-moisture" className="block text-xs font-bold text-slate-700">
                  Moisture (%)
                </label>
                <input
                  id="soil-moisture"
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={form.moisture}
                  onChange={(e) => setForm({ ...form, moisture: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="soil-n" className="block text-xs font-bold text-slate-700">
                  Nitrogen (N)
                </label>
                <input
                  id="soil-n"
                  type="number"
                  min="0"
                  max="300"
                  required
                  value={form.nitrogen}
                  onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="soil-p" className="block text-xs font-bold text-slate-700">
                  Phosphorus (P)
                </label>
                <input
                  id="soil-p"
                  type="number"
                  min="0"
                  max="200"
                  required
                  value={form.phosphorus}
                  onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="soil-k" className="block text-xs font-bold text-slate-700">
                  Potassium (K)
                </label>
                <input
                  id="soil-k"
                  type="number"
                  min="0"
                  max="300"
                  required
                  value={form.potassium}
                  onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="soil-oc" className="block text-xs font-bold text-slate-700">
                  Org. Carbon %
                </label>
                <input
                  id="soil-oc"
                  type="number"
                  step="0.05"
                  min="0"
                  max="5"
                  value={form.organicCarbon}
                  onChange={(e) => setForm({ ...form, organicCarbon: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="soil-rain" className="block text-xs font-bold text-slate-700">
                  48h Rain (mm)
                </label>
                <input
                  id="soil-rain"
                  type="number"
                  step="0.5"
                  min="0"
                  value={form.precipitationMm}
                  onChange={(e) => setForm({ ...form, precipitationMm: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="soil-temp" className="block text-xs font-bold text-slate-700">
                  Air Temp (°C)
                </label>
                <input
                  id="soil-temp"
                  type="number"
                  value={form.temperature}
                  onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || farms.length === 0}
              className="min-h-12 w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Computing Precision Advisory...' : 'Compute Fertilizer & Irrigation Plan'}
            </button>
          </form>
        </section>

        {/* Computed Advisory Output */}
        <section aria-labelledby="soil-result-heading" className="space-y-5 lg:col-span-7">
          {selectedReport ? (
            <div className="space-y-5 rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 id="soil-result-heading" className="text-lg font-extrabold text-slate-900">
                    {selectedReport.farm?.name || 'Farm'} — {selectedReport.cropName} Prescription
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tested {new Date(selectedReport.testedAt || selectedReport.createdAt).toLocaleString()} · pH{' '}
                    {selectedReport.ph} · Moisture {selectedReport.moisture}% · NPK ({selectedReport.nitrogen}/
                    {selectedReport.phosphorus}/{selectedReport.potassium})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="block text-[11px] font-bold text-slate-500 uppercase">Soil Health Index</span>
                    <span className="text-3xl font-extrabold text-emerald-700">{selectedReport.soilHealthScore}/100</span>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${gradeBadge(selectedReport.grade)}`}>
                    {selectedReport.grade}
                  </span>
                </div>
              </div>

              {/* Smart Irrigation Block */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-sky-950">
                    <Droplets className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    Weather-Aware Smart Irrigation Schedule
                  </h3>
                  <span className="rounded-full bg-sky-800 px-2.5 py-0.5 text-xs font-bold text-white">
                    Est. {selectedReport.irrigationPlan?.estimatedWaterSavingsPct || 32}% Water Saved
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-900">{selectedReport.irrigationPlan?.schedule}</p>
                <p className="mt-1 text-xs text-slate-700">{selectedReport.irrigationPlan?.weatherAdjustedNote}</p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs font-semibold text-sky-900">
                  <span>Volume: {selectedReport.irrigationPlan?.litersPerAcre?.toLocaleString()} L/acre</span>
                  <span>Next Cycle: in {selectedReport.irrigationPlan?.nextIrrigationHours} hours</span>
                </div>
              </div>

              {/* NPK Prescription Table */}
              <div>
                <h3 className="mb-2 text-sm font-bold text-slate-900">NPK & Soil Amendment Prescription</h3>
                <div tabIndex={0} role="region" aria-label="Fertilizer prescription table" className="table-wrapper">
                  <table className="agri-table text-xs">
                    <thead className="bg-slate-100 font-bold text-slate-700 uppercase">
                      <tr>
                        <th scope="col" className="px-3 py-2.5">Nutrient</th>
                        <th scope="col" className="px-3 py-2.5">Status</th>
                        <th scope="col" className="px-3 py-2.5">Dosage</th>
                        <th scope="col" className="px-3 py-2.5">Product & Timing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(selectedReport.fertilizerPlan || []).map((item, idx) => (
                        <tr key={idx}>
                          <th scope="row" className="px-3 py-2.5 text-slate-900">
                            {item.nutrient}
                          </th>
                          <td data-label="Status" className="px-3 py-2.5 font-semibold text-amber-900">
                            {item.status}
                          </td>
                          <td data-label="Dosage" className="px-3 py-2.5 font-bold text-emerald-800">
                            {item.dosageKgPerAcre > 0 ? `${item.dosageKgPerAcre} kg/acre` : 'None'}
                          </td>
                          <td data-label="Product & Timing" className="px-3 py-2.5 text-slate-700">
                            <div className="font-semibold text-slate-900">{item.productSuggestion}</div>
                            <div className="text-[11px] text-slate-500">{item.timing}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ROI Projection */}
              {selectedReport.roiProjection && (
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-emerald-950 p-4 text-white sm:grid-cols-4">
                  <div>
                    <span className="text-[11px] text-emerald-300">Est. Yield</span>
                    <p className="text-base font-extrabold">{selectedReport.roiProjection.estimatedYieldQuintals} qtl</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300">Gross Revenue</span>
                    <p className="text-base font-extrabold">₹{selectedReport.roiProjection.estimatedRevenue?.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300">Input Cost</span>
                    <p className="text-base font-extrabold">₹{selectedReport.roiProjection.estimatedInputCost?.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 text-[11px] text-amber-300">
                      <IndianRupee className="h-3 w-3" aria-hidden="true" /> Projected Profit
                    </span>
                    <p className="text-base font-extrabold text-amber-300">
                      ₹{selectedReport.roiProjection.projectedNetProfit?.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Expert Sign-Off Note */}
              {selectedReport.expertNote && (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-950">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <div>
                    <p className="font-bold">
                      Verified Agronomist Review ({selectedReport.reviewedBy?.name || 'Field Expert'})
                    </p>
                    <p className="mt-0.5">{selectedReport.expertNote}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              Submit soil parameters on the left to view your personalized precision prescription.
            </div>
          )}

          {/* Previous Reports Selector */}
          {reports.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-bold text-slate-900">Recent Soil Test History ({reports.length})</h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {reports.map((r) => (
                  <button
                    key={r._id}
                    type="button"
                    onClick={() => setSelectedReport(r)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                      selectedReport?._id === r._id
                        ? 'border-emerald-700 bg-emerald-50 font-bold text-emerald-950'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {r.farm?.name || 'Farm'} · {r.cropName} ({r.soilHealthScore}/100)
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

