import {
  ArrowRight,
  CloudSun,
  Droplets,
  FlaskConical,
  Leaf,
  ShieldAlert,
  ShoppingBag,
  Sprout,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function LandingPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [guides, setGuides] = useState([]);

  useEffect(() => {
    api
      .get('/crop-guides')
      .then((res) => setGuides((res.data.guides || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const stats = [
    { value: '10K+', label: 'Farmers Empowered' },
    { value: '30%', label: 'Yield Improvement' },
    { value: '50%', label: 'Water Savings' },
    { value: '100+', label: 'Precision Advisories' },
  ];

  const pillars = [
    {
      title: 'Our Mission',
      text: 'Enhance agricultural productivity and climate resilience through precision soil diagnostics, live weather intelligence, and direct market access.',
      icon: Target,
    },
    {
      title: 'Our Vision',
      text: 'Bridge traditional farming wisdom with accessible digital technology across every rural community and language.',
      icon: TrendingUp,
    },
    {
      title: 'Our Values',
      text: 'Sustainability, soil stewardship, verified agronomic science, and inclusive design for smallholder farmers.',
      icon: Leaf,
    },
    {
      title: 'Our Impact',
      text: 'Lower input waste, faster pest containment, optimized drip irrigation, and stronger net farm profitability.',
      icon: Users,
    },
  ];

  const features = [
    {
      title: 'Precision Soil & NPK Lab',
      desc: 'Compute 0–100 Soil Health Index, exact kg/acre Urea/DAP/MOP prescriptions, and crop ROI projections.',
      icon: FlaskConical,
    },
    {
      title: 'Live Weather & Smart Irrigation',
      desc: 'GPS and city-based meteorological forecasts fused with evapotranspiration alerts to save up to 50% water.',
      icon: CloudSun,
    },
    {
      title: 'Crop Lifecycle & Pest Radar',
      desc: 'Track sowing-to-harvest milestones, log treatments, and receive expert-verified regional pest outbreak alerts.',
      icon: ShieldAlert,
    },
    {
      title: 'Verified Agri-Marketplace',
      desc: 'Procure certified seeds, IoT soil sensors, bio-pesticides, and drone spraying services with printable digital receipts.',
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <div className="absolute inset-0 opacity-25">
          <SafeImage
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-800/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-300 uppercase">
              <Sprout className="h-4 w-4" aria-hidden="true" />
              {t('brandTagline')}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-emerald-100">{t('heroSubtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user ? '/dashboard' : '/auth'}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-base font-bold text-emerald-950 shadow-md hover:bg-amber-300"
              >
                <span>{user ? t('getStarted') : 'Get Started Free'}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-900/70 px-6 py-3 text-base font-semibold text-white hover:bg-emerald-800"
              >
                {t('exploreMarket')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics */}
      <section aria-label="Platform impact metrics" className="mx-auto -mt-10 max-w-6xl px-4 relative z-10">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-emerald-100 bg-white p-6 text-center shadow-sm"
            >
              <p className="text-3xl font-extrabold text-emerald-700">{s.value}</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About Us Pillars */}
      <section aria-labelledby="about-heading" className="mx-auto max-w-7xl px-4">
        <div className="text-center">
          <span className="text-xs font-bold tracking-widest text-emerald-700 uppercase">About Us</span>
          <h2 id="about-heading" className="mt-2 text-3xl font-extrabold text-slate-900">
            Welcome to AgriTech
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Built for farmers, field agronomists, and agricultural cooperatives to replace guesswork with verified field data.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <article
                key={p.title}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Core Features */}
      <section aria-labelledby="features-heading" className="bg-emerald-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <h2 id="features-heading" className="text-3xl font-extrabold">
              Our Smart Farming Suite
            </h2>
            <p className="mt-2 text-emerald-200">
              End-to-end agricultural intelligence from soil testing to harvest sales.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <article key={f.title} className="rounded-2xl bg-white p-6 text-slate-900 shadow-md">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Crop Encyclopedia Teaser */}
      {guides.length > 0 && (
        <section aria-labelledby="encyclopedia-heading" className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="encyclopedia-heading" className="text-2xl font-extrabold text-slate-900">
                Agricultural Crop Encyclopedia
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore planting windows, NPK soil targets, pest defenses, and mandi price benchmarks.
              </p>
            </div>
            <Link
              to="/crop-guides"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:underline"
            >
              View all crops <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {guides.map((g) => (
              <article
                key={g._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
              >
                <SafeImage src={g.imageUrl} alt={`${g.name} field cultivation`} className="h-44 w-full object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">{g.name}</h3>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {g.season}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs italic text-slate-500">{g.scientificName}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{g.description}</p>
                  <Link
                    to="/crop-guides"
                    className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-900"
                  >
                    Learn More <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

