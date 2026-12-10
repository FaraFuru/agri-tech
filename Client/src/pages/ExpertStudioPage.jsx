import { CheckCircle2, ClipboardCheck, Stethoscope } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';

export default function ExpertStudioPage() {
  const [reports, setReports] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [expertNote, setExpertNote] = useState('');

  const loadData = () => {
    Promise.all([api.get('/soil-reports'), api.get('/admin/analytics')])
      .then(([sRes, aRes]) => {
        setReports(sRes.data.reports || []);
        setAnalytics(aRes.data);
      })
      .catch(() => toast.error('Failed to load Field Expert studio'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await api.patch(`/soil-reports/${reviewTarget._id}/review`, { expertNote });
      toast.success('Agronomic sign-off saved');
      setReviewTarget(null);
      setExpertNote('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save review');
    }
  };

  const pendingCount = reports.filter((r) => !r.expertNote).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-900">
            <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
            Field Operator & Agronomist Studio
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Agronomic Soil Review & Regional Diagnostics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review farmer-submitted NPK soil analyses, publish verified field prescriptions, and monitor regional soil health grades.
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-950">
          Pending Soil Reviews: {pendingCount}
        </div>
      </div>

      {/* Soil Grade Chart */}
      {analytics?.soilGradeBreakdown?.length > 0 && (
        <section aria-labelledby="soil-grade-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 id="soil-grade-heading" className="text-lg font-bold text-slate-900">
            Regional Soil Health Grade Distribution
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.soilGradeBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="grade" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Soil Reports" fill="#0d9488" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Soil Reports Queue */}
      <section aria-labelledby="soil-queue-heading" className="space-y-4">
        <h2 id="soil-queue-heading" className="text-lg font-bold text-slate-900">
          Farmer Soil Test Queue ({reports.length})
        </h2>

        <div tabIndex={0} role="region" aria-labelledby="soil-queue-heading" className="table-wrapper shadow-xs">
          <table className="agri-table text-sm">
            <thead className="bg-emerald-900 text-xs font-bold text-white uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">Farmer & Farm</th>
                <th scope="col" className="px-4 py-3">Crop</th>
                <th scope="col" className="px-4 py-3">pH / Moisture / NPK</th>
                <th scope="col" className="px-4 py-3">Index & Grade</th>
                <th scope="col" className="px-4 py-3">Expert Status</th>
                <th scope="col" className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {reports.map((r) => (
                <tr key={r._id} className="hover:bg-emerald-50/40">
                  <th scope="row" className="px-4 py-3 text-slate-900">
                    <div>{r.farmer?.name || 'Farmer'}</div>
                    <div className="text-xs font-normal text-slate-500">{r.farm?.name}</div>
                  </th>
                  <td data-label="Crop" className="px-4 py-3 font-semibold text-slate-800">
                    {r.cropName}
                  </td>
                  <td data-label="pH / Moisture / NPK" className="px-4 py-3 text-xs text-slate-700">
                    pH {r.ph} · {r.moisture}% · N:{r.nitrogen} P:{r.phosphorus} K:{r.potassium}
                  </td>
                  <td data-label="Index & Grade" className="px-4 py-3 font-bold text-emerald-800">
                    {r.soilHealthScore}/100 ({r.grade})
                  </td>
                  <td data-label="Expert Status" className="px-4 py-3 text-xs">
                    {r.expertNote ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Reviewed
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900">
                        Awaiting Review
                      </span>
                    )}
                  </td>
                  <td data-label="Action" className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(r);
                        setExpertNote(r.expertNote || '');
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {r.expertNote ? 'Update Note' : 'Prescribe'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ModalDialog
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Agronomist Soil Sign-Off & Prescription"
      >
        {reviewTarget && (
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="rounded-xl bg-stone-50 p-3 text-xs text-slate-700">
              <strong>{reviewTarget.farm?.name}</strong> ({reviewTarget.cropName}) · Soil Score:{' '}
              <strong>{reviewTarget.soilHealthScore}/100</strong> · pH {reviewTarget.ph}, Moisture {reviewTarget.moisture}%
            </div>
            <div>
              <label htmlFor="exp-note" className="block text-sm font-semibold text-slate-800">
                Verified Agronomic Recommendation *
              </label>
              <textarea
                id="exp-note"
                rows={4}
                required
                autoFocus
                value={expertNote}
                onChange={(e) => setExpertNote(e.target.value)}
                placeholder="Write tailored lime/NPK timing, irrigation advice, and pest scouting guidance..."
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white"
              >
                Publish Expert Review
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}

