import { Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';

const EMPTY_FORM = {
  name: '',
  location: '',
  areaSize: '',
  soilType: 'Loamy',
  irrigationMethod: 'Drip',
  primaryCrop: '',
  establishedDate: new Date().toISOString().slice(0, 10),
  status: 'active',
};

export default function FarmsPage() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadFarms = () => {
    setLoading(true);
    api
      .get('/farms')
      .then((res) => setFarms(res.data.farms || []))
      .catch(() => toast.error('Failed to load farms'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFarms();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (farm) => {
    setEditingId(farm._id);
    setForm({
      name: farm.name,
      location: farm.location,
      areaSize: String(farm.areaSize),
      soilType: farm.soilType || 'Loamy',
      irrigationMethod: farm.irrigationMethod || 'Drip',
      primaryCrop: farm.primaryCrop,
      establishedDate: farm.establishedDate ? new Date(farm.establishedDate).toISOString().slice(0, 10) : '',
      status: farm.status || 'active',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/farms/${editingId}`, form);
        toast.success('Farm details updated');
      } else {
        await api.post('/farms', form);
        toast.success('New farm registered');
      }
      setModalOpen(false);
      loadFarms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save farm');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (farm) => {
    if (!window.confirm(`Delete farm "${farm.name}"?`)) return;
    try {
      await api.delete(`/farms/${farm._id}`);
      toast.success('Farm deleted');
      setFarms((prev) => prev.filter((f) => f._id !== farm._id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete farm');
    }
  };

  const totalAcres = farms.reduce((sum, f) => sum + Number(f.areaSize || 0), 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Farms Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage registered agricultural land parcels · Total Managed Area:{' '}
            <strong className="text-emerald-800">{totalAcres.toFixed(1)} acres</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Register New Farm
        </button>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="farms-table-caption" className="table-wrapper shadow-xs">
        <table className="agri-table text-sm">
          <caption id="farms-table-caption" className="sr-only">
            Registered farms list with location, acreage, soil type, irrigation method, and actions
          </caption>
          <thead className="bg-emerald-900 text-xs font-bold tracking-wider text-white uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">Farm Name</th>
              <th scope="col" className="px-4 py-3.5">Location</th>
              <th scope="col" className="px-4 py-3.5">Area Size</th>
              <th scope="col" className="px-4 py-3.5">Soil & Irrigation</th>
              <th scope="col" className="px-4 py-3.5">Primary Crop</th>
              <th scope="col" className="px-4 py-3.5">Established</th>
              <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading farm registry...
                </td>
              </tr>
            ) : farms.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No farms registered yet. Click “Register New Farm” to add your first field.
                </td>
              </tr>
            ) : (
              farms.map((farm) => (
                <tr key={farm._id} className="hover:bg-emerald-50/40">
                  <th scope="row" className="px-4 py-3.5 text-slate-900">
                    {farm.name}
                  </th>
                  <td data-label="Location" className="px-4 py-3.5 text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      {farm.location}
                    </span>
                  </td>
                  <td data-label="Area Size" className="px-4 py-3.5 font-semibold text-slate-900">
                    {farm.areaSize} acres
                  </td>
                  <td data-label="Soil & Irrigation" className="px-4 py-3.5 text-slate-700">
                    {farm.soilType} · {farm.irrigationMethod}
                  </td>
                  <td data-label="Primary Crop" className="px-4 py-3.5">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                      {farm.primaryCrop}
                    </span>
                  </td>
                  <td data-label="Established" className="px-4 py-3.5 text-slate-600">
                    {farm.establishedDate ? new Date(farm.establishedDate).toLocaleDateString() : '—'}
                  </td>
                  <td data-label="Actions" className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(farm)}
                        aria-label={`Edit ${farm.name}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(farm)}
                        aria-label={`Delete ${farm.name}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-200"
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

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Farm Details' : 'Register New Farm'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="farm-name" className="block text-sm font-semibold text-slate-800">
              Farm Name *
            </label>
            <input
              id="farm-name"
              required
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Green Valley Basmati Farm"
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>

          <div>
            <label htmlFor="farm-location" className="block text-sm font-semibold text-slate-800">
              Location *
            </label>
            <input
              id="farm-location"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Hyderabad Outskirts, Telangana"
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="farm-area" className="block text-sm font-semibold text-slate-800">
                Area Size (acres) *
              </label>
              <input
                id="farm-area"
                type="number"
                step="0.1"
                min="0.1"
                required
                value={form.areaSize}
                onChange={(e) => setForm({ ...form, areaSize: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="farm-date" className="block text-sm font-semibold text-slate-800">
                Established Date
              </label>
              <input
                id="farm-date"
                type="date"
                value={form.establishedDate}
                onChange={(e) => setForm({ ...form, establishedDate: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="farm-soil" className="block text-sm font-semibold text-slate-800">
                Soil Type
              </label>
              <select
                id="farm-soil"
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2"
              >
                {['Loamy', 'Clay', 'Sandy', 'Silt', 'Alluvial', 'Black Cotton'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="farm-irrigation" className="block text-sm font-semibold text-slate-800">
                Irrigation Method
              </label>
              <select
                id="farm-irrigation"
                value={form.irrigationMethod}
                onChange={(e) => setForm({ ...form, irrigationMethod: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2"
              >
                {['Drip', 'Sprinkler', 'Flood', 'Rainfed', 'Subsurface'].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="farm-crop" className="block text-sm font-semibold text-slate-800">
              Primary Crop Type *
            </label>
            <input
              id="farm-crop"
              required
              value={form.primaryCrop}
              onChange={(e) => setForm({ ...form, primaryCrop: e.target.value })}
              placeholder="e.g., Rice, Wheat, Groundnut, Tomatoes"
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Register Farm'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

