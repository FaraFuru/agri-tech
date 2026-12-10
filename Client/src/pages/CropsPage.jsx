import { ClipboardPlus, Edit3, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';

const STAGES = ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturation', 'Harvested'];
const HEALTH = ['Healthy', 'At Risk', 'Pest Alert', 'Water Stress'];

const EMPTY_CROP = {
  farm: '',
  cropName: '',
  variety: '',
  cropType: 'Cereal',
  quantity: '',
  unit: 'acres',
  growthStage: 'Sowing',
  healthStatus: 'Healthy',
  plantedDate: new Date().toISOString().slice(0, 10),
  estimatedHarvestDate: '',
  expectedYieldKg: '',
};

export default function CropsPage() {
  const [crops, setCrops] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CROP);
  const [treatCrop, setTreatCrop] = useState(null);
  const [treatForm, setTreatForm] = useState({ type: 'Fertilizer', product: '', dosage: '', notes: '' });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/crops'), api.get('/farms')])
      .then(([cRes, fRes]) => {
        setCrops(cRes.data.crops || []);
        setFarms(fRes.data.farms || []);
      })
      .catch(() => toast.error('Failed to load crops'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_CROP, farm: farms[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (crop) => {
    setEditingId(crop._id);
    setForm({
      farm: crop.farm?._id || crop.farm,
      cropName: crop.cropName,
      variety: crop.variety,
      cropType: crop.cropType || 'Cereal',
      quantity: String(crop.quantity),
      unit: crop.unit || 'acres',
      growthStage: crop.growthStage,
      healthStatus: crop.healthStatus,
      plantedDate: crop.plantedDate ? new Date(crop.plantedDate).toISOString().slice(0, 10) : '',
      estimatedHarvestDate: crop.estimatedHarvestDate ? new Date(crop.estimatedHarvestDate).toISOString().slice(0, 10) : '',
      expectedYieldKg: String(crop.expectedYieldKg || ''),
    });
    setModalOpen(true);
  };

  const handleSaveCrop = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/crops/${editingId}`, form);
        toast.success('Crop updated');
      } else {
        await api.post('/crops', form);
        toast.success('New crop planting added');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save crop');
    }
  };

  const handleDeleteCrop = async (crop) => {
    if (!window.confirm(`Delete crop "${crop.cropName} (${crop.variety})"?`)) return;
    try {
      await api.delete(`/crops/${crop._id}`);
      toast.success('Crop deleted');
      setCrops((prev) => prev.filter((c) => c._id !== crop._id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAddTreatment = async (e) => {
    e.preventDefault();
    if (!treatCrop) return;
    try {
      const { data } = await api.post(`/crops/${treatCrop._id}/treatments`, treatForm);
      setCrops((prev) => prev.map((c) => (c._id === treatCrop._id ? data.crop : c)));
      toast.success('Treatment logged to crop history');
      setTreatCrop(null);
      setTreatForm({ type: 'Fertilizer', product: '', dosage: '', notes: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log treatment');
    }
  };

  const badgeForHealth = (status) => {
    if (status === 'Healthy') return 'bg-emerald-100 text-emerald-900';
    if (status === 'Pest Alert') return 'bg-rose-100 text-rose-900';
    return 'bg-amber-100 text-amber-900';
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Crops & Field Tracking</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track planting dates, growth stages, expected yields, and applied fertilizers/treatments.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={farms.length === 0}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Crop
        </button>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="crops-table-caption" className="table-wrapper shadow-xs">
        <table className="agri-table text-sm">
          <caption id="crops-table-caption" className="sr-only">
            Tracked crops with variety, farm, growth stage, health status, dates, and actions
          </caption>
          <thead className="bg-emerald-900 text-xs font-bold tracking-wider text-white uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">Crop & Variety</th>
              <th scope="col" className="px-4 py-3.5">Farm</th>
              <th scope="col" className="px-4 py-3.5">Stage & Health</th>
              <th scope="col" className="px-4 py-3.5">Quantity</th>
              <th scope="col" className="px-4 py-3.5">Planted / Harvest</th>
              <th scope="col" className="px-4 py-3.5">Treatments</th>
              <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading crops...
                </td>
              </tr>
            ) : crops.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No crops tracked yet. Register a farm first, then click “Add Crop”.
                </td>
              </tr>
            ) : (
              crops.map((crop) => (
                <tr key={crop._id} className="hover:bg-emerald-50/40">
                  <th scope="row" className="px-4 py-3.5 text-slate-900">
                    <div>{crop.cropName}</div>
                    <div className="text-xs font-normal text-slate-500">{crop.variety}</div>
                  </th>
                  <td data-label="Farm" className="px-4 py-3.5 text-slate-700">
                    {crop.farm?.name || 'N/A'}
                  </td>
                  <td data-label="Stage & Health" className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                        {crop.growthStage}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeForHealth(crop.healthStatus)}`}>
                        {crop.healthStatus}
                      </span>
                    </div>
                  </td>
                  <td data-label="Quantity" className="px-4 py-3.5 font-semibold text-slate-900">
                    {crop.quantity} {crop.unit}
                    <div className="text-xs font-normal text-slate-500">Est. {crop.expectedYieldKg} kg</div>
                  </td>
                  <td data-label="Planted / Harvest" className="px-4 py-3.5 text-xs text-slate-700">
                    <div>Planted: {new Date(crop.plantedDate).toLocaleDateString()}</div>
                    <div>Harvest: {new Date(crop.estimatedHarvestDate).toLocaleDateString()}</div>
                  </td>
                  <td data-label="Treatments" className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setTreatCrop(crop)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-200"
                    >
                      <ClipboardPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Log ({crop.treatmentsApplied?.length || 0})
                    </button>
                  </td>
                  <td data-label="Actions" className="px-4 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(crop)}
                        aria-label={`Edit ${crop.cropName}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCrop(crop)}
                        aria-label={`Delete ${crop.cropName}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800 hover:bg-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Crop Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Update Crop Lifecycle' : 'Add New Crop Planting'}
      >
        <form onSubmit={handleSaveCrop} className="space-y-4">
          <div>
            <label htmlFor="crop-farm" className="block text-sm font-semibold text-slate-800">
              Select Farm *
            </label>
            <select
              id="crop-farm"
              required
              value={form.farm}
              onChange={(e) => setForm({ ...form, farm: e.target.value })}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2"
            >
              {farms.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.areaSize} acres)
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="crop-name" className="block text-sm font-semibold text-slate-800">
                Crop Name *
              </label>
              <input
                id="crop-name"
                required
                value={form.cropName}
                onChange={(e) => setForm({ ...form, cropName: e.target.value })}
                placeholder="e.g., Rice, Wheat, Tomatoes"
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="crop-variety" className="block text-sm font-semibold text-slate-800">
                Variety *
              </label>
              <input
                id="crop-variety"
                required
                value={form.variety}
                onChange={(e) => setForm({ ...form, variety: e.target.value })}
                placeholder="e.g., Pusa Basmati 1121"
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="crop-qty" className="block text-sm font-semibold text-slate-800">
                Quantity *
              </label>
              <input
                id="crop-qty"
                type="number"
                step="0.1"
                min="0.1"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="crop-unit" className="block text-sm font-semibold text-slate-800">
                Unit
              </label>
              <select
                id="crop-unit"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2"
              >
                <option value="acres">acres</option>
                <option value="kg">kg</option>
                <option value="quintals">quintals</option>
              </select>
            </div>
            <div>
              <label htmlFor="crop-yield" className="block text-sm font-semibold text-slate-800">
                Est. Yield (kg)
              </label>
              <input
                id="crop-yield"
                type="number"
                min="0"
                value={form.expectedYieldKg}
                onChange={(e) => setForm({ ...form, expectedYieldKg: e.target.value })}
                placeholder="e.g., 4500"
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="crop-stage" className="block text-sm font-semibold text-slate-800">
                Growth Stage
              </label>
              <select
                id="crop-stage"
                value={form.growthStage}
                onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="crop-health" className="block text-sm font-semibold text-slate-800">
                Health Status
              </label>
              <select
                id="crop-health"
                value={form.healthStatus}
                onChange={(e) => setForm({ ...form, healthStatus: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2"
              >
                {HEALTH.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="crop-planted" className="block text-sm font-semibold text-slate-800">
                Planted Date *
              </label>
              <input
                id="crop-planted"
                type="date"
                required
                value={form.plantedDate}
                onChange={(e) => setForm({ ...form, plantedDate: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="crop-harvest" className="block text-sm font-semibold text-slate-800">
                Est. Harvest Date *
              </label>
              <input
                id="crop-harvest"
                type="date"
                required
                value={form.estimatedHarvestDate}
                onChange={(e) => setForm({ ...form, estimatedHarvestDate: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {editingId ? 'Save Changes' : 'Add Crop'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Treatment Log Modal */}
      <ModalDialog
        open={Boolean(treatCrop)}
        onClose={() => setTreatCrop(null)}
        title={treatCrop ? `Field Treatments — ${treatCrop.cropName}` : 'Log Treatment'}
      >
        {treatCrop && (
          <div className="space-y-5">
            <form onSubmit={handleAddTreatment} className="space-y-3 rounded-xl bg-stone-50 p-4">
              <h2 className="text-sm font-bold text-slate-900">Record New Activity / Treatment</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="treat-type" className="block text-xs font-semibold text-slate-700">
                    Activity Type
                  </label>
                  <select
                    id="treat-type"
                    value={treatForm.type}
                    onChange={(e) => setTreatForm({ ...treatForm, type: e.target.value })}
                    className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    {['Fertilizer', 'Pesticide', 'Irrigation', 'Soil Amendment', 'Inspection'].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="treat-dosage" className="block text-xs font-semibold text-slate-700">
                    Dosage / Volume
                  </label>
                  <input
                    id="treat-dosage"
                    value={treatForm.dosage}
                    onChange={(e) => setTreatForm({ ...treatForm, dosage: e.target.value })}
                    placeholder="e.g., 40 kg/acre"
                    className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="treat-product" className="block text-xs font-semibold text-slate-700">
                  Input / Product Used *
                </label>
                <input
                  id="treat-product"
                  required
                  value={treatForm.product}
                  onChange={(e) => setTreatForm({ ...treatForm, product: e.target.value })}
                  placeholder="e.g., Neem-Coated Urea 46%"
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="treat-notes" className="block text-xs font-semibold text-slate-700">
                  Field Notes
                </label>
                <input
                  id="treat-notes"
                  value={treatForm.notes}
                  onChange={(e) => setTreatForm({ ...treatForm, notes: e.target.value })}
                  placeholder="Observed crop response or weather conditions"
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Save Treatment Log
              </button>
            </form>

            <div>
              <h2 className="text-sm font-bold text-slate-900">Recorded History</h2>
              <ul className="mt-2 space-y-2">
                {treatCrop.treatmentsApplied?.length === 0 ? (
                  <li className="text-xs text-slate-500">No treatments logged yet.</li>
                ) : (
                  treatCrop.treatmentsApplied.map((tr) => (
                    <li key={tr._id} className="rounded-lg border border-slate-200 p-3 text-xs">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>
                          {tr.type}: {tr.product}
                        </span>
                        <span className="text-slate-500">{new Date(tr.date).toLocaleDateString()}</span>
                      </div>
                      {tr.dosage && <p className="mt-0.5 text-emerald-800">Dosage: {tr.dosage}</p>}
                      {tr.notes && <p className="mt-0.5 text-slate-600">{tr.notes}</p>}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

