import {
  CheckCircle2,
  Download,
  FileClock,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';

const COLORS = ['#047857', '#d97706', '#0284c7', '#7c3aed', '#0d9488'];

const EMPTY_PROD = {
  name: '',
  category: 'Seeds',
  price: '',
  unit: '1 unit',
  stock: '50',
  supplier: 'AgriTech Certified Supply',
  description: '',
  imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
};

export default function AdminConsolePage() {
  const [tab, setTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [logs, setLogs] = useState([]);
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [prodForm, setProdForm] = useState(EMPTY_PROD);

  const loadAll = () => {
    Promise.all([
      api.get('/admin/analytics'),
      api.get('/admin/users'),
      api.get('/products'),
      api.get('/bookings'),
      api.get('/admin/audit-logs'),
    ])
      .then(([anaRes, uRes, pRes, bRes, lRes]) => {
        setAnalytics(anaRes.data);
        setUsers(uRes.data.users || []);
        setProducts(pRes.data.products || []);
        setBookings(bRes.data.bookings || []);
        setLogs(lRes.data.logs || []);
      })
      .catch(() => toast.error('Failed to load admin console data'));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleVerify = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}/verify`);
      toast.success(`Updated verification for ${u.name}`);
      loadAll();
    } catch {
      toast.error('Failed to toggle verification');
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Remove user "${u.email}"?`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      toast.success('User deleted');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', prodForm);
      toast.success('Product added to marketplace');
      setProdModalOpen(false);
      setProdForm(EMPTY_PROD);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to add product');
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Delete product "${p.name}"?`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      toast.success('Product deleted');
      loadAll();
    } catch {
      toast.error('Unable to delete product');
    }
  };

  const handleStatusChange = async (bkId, status) => {
    try {
      await api.patch(`/bookings/${bkId}/status`, { status });
      toast.success(`Booking status updated to "${status}"`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleExportCsv = async () => {
    try {
      const response = await api.get('/admin/analytics/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'agritech-platform-analytics.csv';
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Platform CSV report downloaded');
    } catch {
      toast.error('Export failed');
    }
  };

  const summary = analytics?.summary || {};

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Governance & Platform Analytics Console
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of agricultural users, inventory supply, order fulfillment, MongoDB aggregation analytics, and immutable audit logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setProdModalOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Product
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: 'Total Users', value: summary.totalUsers ?? 0 },
          { label: 'Total Farms', value: summary.totalFarms ?? 0 },
          { label: 'Total Products', value: summary.totalProducts ?? 0 },
          { label: 'Total Bookings', value: summary.totalBookings ?? 0 },
          { label: 'Gross Volume', value: `₹${(summary.totalRevenue ?? 0).toLocaleString()}` },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase">{k.label}</span>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Console Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist" aria-label="Admin sections">
        {[
          { id: 'overview', label: 'Analytics Overview', icon: ShieldCheck },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'bookings', label: `Bookings (${bookings.length})`, icon: CheckCircle2 },
          { id: 'audit', label: `Audit Logs (${logs.length})`, icon: FileClock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-bold transition ${
                tab === item.id
                  ? 'bg-emerald-800 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">System Entity Overview</h2>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.systemOverview || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="Count" radius={[8, 8, 0, 0]}>
                    {(analytics?.systemOverview || []).map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">Marketplace Revenue by Category (₹)</h2>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.bookingByCategory || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill="#047857" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* TAB: USERS */}
      {tab === 'users' && (
        <div tabIndex={0} role="region" aria-label="User governance table" className="table-wrapper shadow-xs">
          <table className="agri-table text-sm">
            <thead className="bg-emerald-900 text-xs font-bold text-white uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">User Name</th>
                <th scope="col" className="px-4 py-3">Email</th>
                <th scope="col" className="px-4 py-3">Role</th>
                <th scope="col" className="px-4 py-3">Verified</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u._id}>
                  <th scope="row" className="px-4 py-3 text-slate-900">
                    {u.name}
                  </th>
                  <td data-label="Email" className="px-4 py-3 text-slate-700">
                    {u.email}
                  </td>
                  <td data-label="Role" className="px-4 py-3 capitalize font-semibold text-emerald-900">
                    {u.role}
                  </td>
                  <td data-label="Verified" className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        u.isVerified ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td data-label="Actions" className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleVerify(u)}
                        className="min-h-9 rounded-lg bg-emerald-100 px-3 text-xs font-bold text-emerald-900 hover:bg-emerald-200"
                      >
                        {u.isVerified ? 'Unverify' : 'Verify'}
                      </button>
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          aria-label={`Delete ${u.email}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-rose-100 px-3 text-xs font-bold text-rose-800 hover:bg-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === 'products' && (
        <div tabIndex={0} role="region" aria-label="Product inventory table" className="table-wrapper shadow-xs">
          <table className="agri-table text-sm">
            <thead className="bg-emerald-900 text-xs font-bold text-white uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">Product Name</th>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3">Price</th>
                <th scope="col" className="px-4 py-3">Stock</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((p) => (
                <tr key={p._id}>
                  <th scope="row" className="px-4 py-3 text-slate-900">
                    {p.name}
                  </th>
                  <td data-label="Category" className="px-4 py-3 text-slate-700">
                    {p.category}
                  </td>
                  <td data-label="Price" className="px-4 py-3 font-bold text-emerald-800">
                    ₹{p.price.toLocaleString()}
                  </td>
                  <td data-label="Stock" className="px-4 py-3 font-semibold text-slate-800">
                    {p.stock}
                  </td>
                  <td data-label="Actions" className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p)}
                      aria-label={`Delete ${p.name}`}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-rose-100 px-3 text-xs font-bold text-rose-800 hover:bg-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: BOOKINGS */}
      {tab === 'bookings' && (
        <div tabIndex={0} role="region" aria-label="All bookings fulfillment table" className="table-wrapper shadow-xs">
          <table className="agri-table text-sm">
            <thead className="bg-emerald-900 text-xs font-bold text-white uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">Code</th>
                <th scope="col" className="px-4 py-3">Customer</th>
                <th scope="col" className="px-4 py-3">Product</th>
                <th scope="col" className="px-4 py-3">Total</th>
                <th scope="col" className="px-4 py-3">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bookings.map((bk) => (
                <tr key={bk._id}>
                  <th scope="row" className="px-4 py-3 font-mono text-xs text-emerald-900">
                    {bk.bookingCode}
                  </th>
                  <td data-label="Customer" className="px-4 py-3 text-slate-700">
                    {bk.customerName}
                  </td>
                  <td data-label="Product" className="px-4 py-3 text-slate-800">
                    {bk.product?.name} (×{bk.quantity})
                  </td>
                  <td data-label="Total" className="px-4 py-3 font-bold text-slate-900">
                    ₹{bk.totalAmount?.toLocaleString()}
                  </td>
                  <td data-label="Fulfillment Status" className="px-4 py-3">
                    <label htmlFor={`st-${bk._id}`} className="visually-hidden">
                      Change status for {bk.bookingCode}
                    </label>
                    <select
                      id={`st-${bk._id}`}
                      value={bk.status}
                      onChange={(e) => handleStatusChange(bk._id, e.target.value)}
                      className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold capitalize"
                    >
                      {['pending', 'confirmed', 'on the way', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="space-y-2.5">
          {logs.map((log) => (
            <div
              key={log._id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
            >
              <div>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono font-bold text-emerald-900">
                  {log.action}
                </span>
                <span className="ml-2 font-bold text-slate-900">
                  {log.actorName} ({log.actorRole})
                </span>
                <p className="mt-1 text-slate-600">{log.details}</p>
              </div>
              <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {/* Add Product Native Dialog */}
      <ModalDialog open={prodModalOpen} onClose={() => setProdModalOpen(false)} title="Add New Agricultural Product">
        <form onSubmit={handleAddProduct} className="space-y-4">
          <div>
            <label htmlFor="prod-name" className="block text-sm font-semibold text-slate-800">
              Product Name *
            </label>
            <input
              id="prod-name"
              required
              autoFocus
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              placeholder="e.g., Organic Vermicompost 25kg"
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-cat" className="block text-sm font-semibold text-slate-800">
                Category *
              </label>
              <select
                id="prod-cat"
                value={prodForm.category}
                onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              >
                {['Seeds', 'Fertilizers', 'Pesticides', 'Equipment', 'Sensors', 'Services'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prod-price" className="block text-sm font-semibold text-slate-800">
                Price (₹) *
              </label>
              <input
                id="prod-price"
                type="number"
                min="1"
                required
                value={prodForm.price}
                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="prod-stock" className="block text-sm font-semibold text-slate-800">
                Stock *
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                required
                value={prodForm.stock}
                onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>
          <div>
            <label htmlFor="prod-img" className="block text-sm font-semibold text-slate-800">
              Image URL
            </label>
            <input
              id="prod-img"
              type="url"
              value={prodForm.imageUrl}
              onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>
          <div>
            <label htmlFor="prod-desc" className="block text-sm font-semibold text-slate-800">
              Description *
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              required
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProdModalOpen(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white"
            >
              Save Product
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

