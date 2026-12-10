import {
  AlertTriangle,
  ArrowRight,
  Download,
  FlaskConical,
  Package,
  Sprout,
  Tractor,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api/client';
import SafeImage from '../components/SafeImage';
import WeatherWidget from '../components/WeatherWidget';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [guides, setGuides] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/analytics'),
      api.get('/crop-guides'),
      api.get('/pest-alerts?status=active'),
    ])
      .then(([anaRes, guideRes, alertRes]) => {
        setAnalytics(anaRes.data);
        setGuides(guideRes.data.guides || []);
        setAlerts((alertRes.data.alerts || []).slice(0, 3));
      })
      .catch(() => toast.error('Could not load dashboard metrics'))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = async () => {
    try {
      const response = await api.get('/admin/analytics/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'agritech-farm-analytics.csv';
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Farm analytics CSV exported');
    } catch {
      toast.error('CSV export failed');
    }
  };

  const summary = analytics?.summary || {};
  const kpis = [
    { label: 'Active Farms', value: summary.totalFarms ?? 0, icon: Tractor, to: '/farms', color: 'bg-emerald-100 text-emerald-800' },
    { label: 'Monitored Crops', value: summary.totalCrops ?? 0, icon: Sprout, to: '/crops', color: 'bg-lime-100 text-lime-800' },
    { label: 'Avg Soil Index', value: `${summary.avgSoilScore ?? 0}/100`, icon: FlaskConical, to: '/soil-lab', color: 'bg-teal-100 text-teal-800' },
    { label: 'Resource Bookings', value: summary.totalBookings ?? 0, icon: Package, to: '/bookings', color: 'bg-amber-100 text-amber-900' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Centralized smart farming command center · Region: {user?.region || 'Hyderabad, Telangana'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Yield CSV
          </button>
          <Link
            to="/soil-lab"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            Run Soil Analysis
          </Link>
        </div>
      </div>

      {/* Live Weather Forecast Module */}
      <WeatherWidget defaultCity={user?.region?.split(',')[0] || 'Hyderabad'} />

      {/* KPI Summary Cards */}
      <section aria-label="Farm key performance indicators" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-400 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" aria-hidden="true" />
              </div>
              <p className="mt-4 text-2xl font-extrabold text-slate-900">{loading ? '…' : item.value}</p>
              <p className="text-sm font-medium text-slate-600">{item.label}</p>
            </Link>
          );
        })}
      </section>

      {/* Analytics + Active Pest Alerts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="yield-chart-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 id="yield-chart-heading" className="text-lg font-bold text-slate-900">
                Expected vs. Actual Crop Yield (kg)
              </h2>
              <p className="text-xs text-slate-500">MongoDB Aggregation pipeline across tracked plots</p>
            </div>
          </div>

          <figure className="mt-4">
            <div className="h-72 w-full">
              {analytics?.cropYieldByType?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.cropYieldByType}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="crop" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="expectedYieldKg" name="Expected Yield (kg)" fill="#047857" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="actualYieldKg" name="Actual / Projected (kg)" fill="#d97706" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl bg-stone-50 text-sm text-slate-500">
                  Add crops to generate live yield analytics.
                </div>
              )}
            </div>
            <figcaption className="mt-2 text-xs text-slate-500">
              Comparison of projected and realized harvest weights grouped by crop species.
            </figcaption>
          </figure>
        </section>

        <section
          aria-labelledby="alerts-panel-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 id="alerts-panel-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
              Active Pest Alerts
            </h2>
            <Link to="/pest-alerts" className="text-xs font-bold text-emerald-700 hover:underline">
              View All
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {alerts.length === 0 ? (
              <li className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
                No active pest outbreaks reported in your region.
              </li>
            ) : (
              alerts.map((a) => (
                <li key={a._id} className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{a.title}</span>
                    <span className="rounded-full bg-rose-700 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      {a.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-amber-900">
                    Crop: {a.cropAffected} · {a.region}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-700">{a.recommendedTreatment}</p>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      {/* Agricultural Information Cards */}
      <section aria-labelledby="agri-info-heading">
        <div className="flex items-center justify-between">
          <h2 id="agri-info-heading" className="text-xl font-extrabold text-slate-900">
            Agricultural Information & Crop Guides
          </h2>
          <Link to="/crop-guides" className="text-sm font-bold text-emerald-700 hover:underline">
            Open Full Encyclopedia
          </Link>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {guides.slice(0, 6).map((g) => (
            <article
              key={g._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
            >
              <SafeImage src={g.imageUrl} alt={`${g.name} cultivation guide`} className="h-40 w-full object-cover" />
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{g.name}</h3>
                  <span className="text-xs font-bold text-emerald-700">₹{g.marketPricePerQuintal}/qtl</span>
                </div>
                <p className="text-xs italic text-slate-500">{g.scientificName}</p>
                <p className="mt-2 text-xs text-slate-600">
                  Sowing: <strong>{g.sowingTime}</strong> · Harvest: <strong>{g.harvestTime}</strong>
                </p>
                <Link
                  to={`/crop-guides?crop=${encodeURIComponent(g.name)}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline"
                >
                  Inspect Soil & Pest Guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

