import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Gauge,
  MapPin,
  Navigation,
  Search,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useLanguage } from '../context/LanguageContext';

const ICONS = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  'cloud-fog': CloudFog,
  'cloud-drizzle': CloudDrizzle,
  'cloud-rain': CloudRain,
  'cloud-lightning': CloudLightning,
};

export default function WeatherWidget({ defaultCity = 'Hyderabad', onWeatherLoaded }) {
  const { t } = useLanguage();
  const [cityQuery, setCityQuery] = useState(defaultCity);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchWeather = useCallback(
    async (params) => {
      setLoading(true);
      try {
        const { data } = await api.get('/weather', { params });
        setWeather(data.weather);
        setStatusMsg(`Weather updated for ${data.weather.city}: ${data.weather.temperature}°C, ${data.weather.description}`);
        onWeatherLoaded?.(data.weather);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load weather data');
      } finally {
        setLoading(false);
      }
    },
    [onWeatherLoaded]
  );

  useEffect(() => {
    fetchWeather({ city: defaultCity });
  }, [defaultCity, fetchWeather]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    fetchWeather({ city: cityQuery.trim() });
  };

  const handleGeoLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    toast.loading('Detecting field coordinates...', { id: 'geo' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        toast.dismiss('geo');
        fetchWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => {
        toast.dismiss('geo');
        toast.error('Location permission denied — showing default regional forecast');
        fetchWeather({ city: defaultCity });
      },
      { timeout: 6000 }
    );
  };

  const WeatherIcon = ICONS[weather?.icon] || CloudSun;

  return (
    <section
      aria-labelledby="weather-heading"
      className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-xs"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="weather-heading" className="text-lg font-bold text-emerald-950">
            {t('weatherTitle')}
          </h2>
          <p className="text-xs text-slate-600">
            {weather ? `Location: ${weather.city}${weather.country ? `, ${weather.country}` : ''} · ${weather.source}` : 'Fetching live meteorology...'}
          </p>
        </div>

        <search className="w-full md:w-auto">
          <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
            <label htmlFor="weather-city-input" className="visually-hidden">
              Search city for weather forecast
            </label>
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                id="weather-city-input"
                type="search"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={t('searchCity')}
                autocorrect="off"
                spellCheck={false}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleGeoLocation}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-700 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <span>{t('useGps')}</span>
            </button>
          </form>
        </search>
      </div>

      <div aria-live="polite" className="visually-hidden">
        {statusMsg}
      </div>

      {loading || !weather ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-emerald-100/60" />
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-100 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <WeatherIcon className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                  <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>
                    {weather.city}
                    {weather.country ? `, ${weather.country}` : ''}
                  </span>
                </div>
                <p className="text-sm font-medium text-emerald-800">{weather.description}</p>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:grid-cols-4">
              <div className="rounded-xl bg-emerald-50/70 px-3.5 py-2.5">
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-800">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" /> Temp
                </span>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">{weather.temperature}°C</p>
              </div>
              <div className="rounded-xl bg-sky-50/70 px-3.5 py-2.5">
                <span className="flex items-center gap-1 text-xs font-medium text-sky-900">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" /> Humidity
                </span>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">{weather.humidity}%</p>
              </div>
              <div className="rounded-xl bg-amber-50/70 px-3.5 py-2.5">
                <span className="flex items-center gap-1 text-xs font-medium text-amber-900">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" /> Wind
                </span>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">{weather.windSpeed} m/s</p>
              </div>
              <div className="rounded-xl bg-slate-100 px-3.5 py-2.5">
                <span className="flex items-center gap-1 text-xs font-medium text-slate-700">
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" /> Pressure
                </span>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">{weather.pressure} hPa</p>
              </div>
            </div>
          </div>

          {/* 5-day forecast strip */}
          {weather.forecast5Day?.length > 0 && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {weather.forecast5Day.map((day) => {
                const DayIcon = ICONS[day.icon] || CloudSun;
                return (
                  <div
                    key={day.date}
                    className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-2.5 text-center"
                  >
                    <span className="text-xs font-semibold text-slate-600">{day.date}</span>
                    <DayIcon className="my-1.5 h-5 w-5 text-emerald-700" aria-hidden="true" />
                    <span className="text-xs font-bold text-slate-900">
                      {day.tempMax}° / {day.tempMin}°
                    </span>
                    <span className="mt-0.5 text-[11px] text-sky-800">{day.precipitationMm} mm rain</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Smart Irrigation & Field Advisory */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-900 px-4 py-3 text-emerald-50">
            <p className="text-xs font-bold tracking-wide text-amber-300 uppercase">
              Smart Irrigation & Field Advisory
            </p>
            <p className="mt-1 text-sm font-medium">{weather.irrigationRecommendation}</p>
            {weather.agroAdvisory?.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-emerald-100">
                {weather.agroAdvisory.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

