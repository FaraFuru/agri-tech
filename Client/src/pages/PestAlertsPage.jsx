import { AlertTriangle, CheckCircle2, Plus, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';

export default function PestAlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    cropAffected: 'Rice',
    region: user?.region || 'Hyderabad, Telangana',
    severity: 'medium',
    symptoms: '',
    preventiveMeasures: '',
    recommendedTreatment: '',
  });
  const [verifyForm, setVerifyForm] = useState({ status: 'monitoring', recommendedTreatment: '', preventiveMeasures: '' });

  const loadAlerts = () => {
    const params = severityFilter !== 'all' ? { severity: severityFilter } : {};
    api
      .get('/pest-alerts', { params })
      .then((res) => setAlerts(res.data.alerts || []))
      .catch(() => toast.error('Failed to load pest alerts'));
  };

  useEffect(() => {
    loadAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [severityFilter]);

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await api.post('/pest-alerts', form);
      toast.success('Pest outbreak alert submitted');
      setModalOpen(false);
      setForm({
        title: '',
        cropAffected: 'Rice',
        region: user?.region || 'Hyderabad, Telangana',
        severity: 'medium',
        symptoms: '',
        preventiveMeasures: '',
        recommendedTreatment: '',
      });
      loadAlerts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit alert');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!verifyTarget) return;
    try {
      await api.patch(`/pest-alerts/${verifyTarget._id}`, verifyForm);
      toast.success('Pest alert verified and updated');
      setVerifyTarget(null);
      loadAlerts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const sevStyle = (sev) => {
    if (sev === 'critical') return 'bg-rose-700 text-white';
    if (sev === 'high') return 'bg-orange-600 text-white';
    if (sev === 'medium') return 'bg-amber-200 text-amber-950';
    return 'bg-emerald-100 text-emerald-900';
  };

  const canVerify = user && (user.role === 'expert' || user.role === 'admin');

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Domain Innovation #2 · Regional Pest & Disease Outbreak Radar
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Pest & Disease Alerts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Early-warning outbreak feed verified by certified field agronomists with preventive and IPM treatment protocols.
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Report Pest / Disease
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter alerts by severity">
        {['all', 'critical', 'high', 'medium', 'low'].map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setSeverityFilter(lvl)}
            aria-pressed={severityFilter === lvl}
            className={`min-h-9 rounded-full px-4 text-xs font-bold uppercase transition ${
              severityFilter === lvl
                ? 'bg-emerald-800 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {alerts.map((a) => (
          <article key={a._id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase ${sevStyle(a.severity)}`}>
                  {a.severity} severity
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 capitalize">
                  Status: {a.status}
                </span>
              </div>

              <h2 className="mt-3 flex items-start gap-2 text-lg font-bold text-slate-900">
                <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>{a.title}</span>
              </h2>
              <p className="mt-1 text-xs font-semibold text-emerald-800">
                Affected Crop: {a.cropAffected} · Region: {a.region}
              </p>

              <dl className="mt-4 space-y-2 text-sm">
                <div>
                  <dt className="text-xs font-bold text-slate-500 uppercase">Observed Symptoms</dt>
                  <dd className="text-slate-700">{a.symptoms}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-slate-500 uppercase">Preventive Measures</dt>
                  <dd className="text-slate-700">{a.preventiveMeasures}</dd>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3">
                  <dt className="text-xs font-bold text-emerald-900 uppercase">Recommended IPM Treatment</dt>
                  <dd className="mt-0.5 text-xs font-medium text-emerald-950">{a.recommendedTreatment}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                {a.verifiedBy ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span className="font-semibold text-emerald-900">Verified by {a.verifiedBy.name}</span>
                  </>
                ) : (
                  <span>Reported by {a.reportedBy?.name || 'Farmer'} · Awaiting expert verification</span>
                )}
              </div>

              {canVerify && (
                <button
                  type="button"
                  onClick={() => {
                    setVerifyTarget(a);
                    setVerifyForm({
                      status: a.status,
                      recommendedTreatment: a.recommendedTreatment,
                      preventiveMeasures: a.preventiveMeasures,
                    });
                  }}
                  className="min-h-9 rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Verify & Prescribe
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Report Alert Modal */}
      <ModalDialog open={modalOpen} onClose={() => setModalOpen(false)} title="Report Pest or Disease Sighting">
        <form onSubmit={handleReport} className="space-y-4">
          <div>
            <label htmlFor="pest-title" className="block text-sm font-semibold text-slate-800">
              Alert Title *
            </label>
            <input
              id="pest-title"
              required
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Leaf Spot Spreading in Tomato Block"
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="pest-crop" className="block text-sm font-semibold text-slate-800">
                Crop *
              </label>
              <input
                id="pest-crop"
                required
                value={form.cropAffected}
                onChange={(e) => setForm({ ...form, cropAffected: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="pest-region" className="block text-sm font-semibold text-slate-800">
                Region *
              </label>
              <input
                id="pest-region"
                required
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="pest-sev" className="block text-sm font-semibold text-slate-800">
                Severity
              </label>
              <select
                id="pest-sev"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="pest-symptoms" className="block text-sm font-semibold text-slate-800">
              Observed Field Symptoms *
            </label>
            <textarea
              id="pest-symptoms"
              rows={3}
              required
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-rose-700 px-5 py-2 text-sm font-bold text-white hover:bg-rose-800"
            >
              Submit Alert
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Expert Verify Modal */}
      <ModalDialog
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="Verify Pest Alert & Prescribe Treatment"
      >
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="ver-status" className="block text-sm font-semibold text-slate-800">
              Outbreak Status
            </label>
            <select
              id="ver-status"
              value={verifyForm.status}
              onChange={(e) => setVerifyForm({ ...verifyForm, status: e.target.value })}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              <option value="active">Active</option>
              <option value="monitoring">Monitoring</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label htmlFor="ver-prev" className="block text-sm font-semibold text-slate-800">
              Preventive Measures
            </label>
            <textarea
              id="ver-prev"
              rows={2}
              value={verifyForm.preventiveMeasures}
              onChange={(e) => setVerifyForm({ ...verifyForm, preventiveMeasures: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div>
            <label htmlFor="ver-treat" className="block text-sm font-semibold text-slate-800">
              Verified Treatment Prescription
            </label>
            <textarea
              id="ver-treat"
              rows={3}
              required
              value={verifyForm.recommendedTreatment}
              onChange={(e) => setVerifyForm({ ...verifyForm, recommendedTreatment: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVerifyTarget(null)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white"
            >
              Save Verification
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

