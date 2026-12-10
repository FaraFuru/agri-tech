import { Search, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Seeds', 'Fertilizers', 'Pesticides', 'Equipment', 'Sensors', 'Services'];
const CONVENIENCE_FEE = 45;

export default function MarketplacePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [farms, setFarms] = useState([]);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [bookingProduct, setBookingProduct] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    farmId: '',
    quantity: 1,
    paymentMethod: 'UPI / Digital Pay',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadProducts = () => {
    api
      .get('/products', { params: { category, q: query || undefined } })
      .then((res) => setProducts(res.data.products || []))
      .catch(() => toast.error('Failed to load marketplace catalog'));
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  useEffect(() => {
    if (user) {
      api
        .get('/farms')
        .then((res) => setFarms(res.data.farms || []))
        .catch(() => {});
    }
  }, [user]);

  const openBooking = (prod) => {
    if (!user) {
      toast.error('Please sign in to purchase resources or book services');
      navigate('/auth');
      return;
    }
    setBookingProduct(prod);
    setBookingForm({
      customerName: user.name || '',
      customerEmail: user.email || '',
      customerPhone: user.phone || '+91 98480 22110',
      deliveryAddress: user.address || user.region || '',
      farmId: farms[0]?._id || '',
      quantity: 1,
      paymentMethod: 'UPI / Digital Pay',
      notes: '',
    });
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingProduct) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        productId: bookingProduct._id,
        ...bookingForm,
        quantity: Number(bookingForm.quantity),
      });
      toast.success(`Booking ${data.booking.bookingCode} confirmed!`);
      setBookingProduct(null);
      loadProducts();
      navigate('/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Agricultural Resources & Services Marketplace</h1>
          <p className="mt-1 text-sm text-slate-600">
            Certified seeds, fertilizers, IoT soil probes, drip kits, and field drone/agronomist services with authoritative pricing.
          </p>
        </div>

        <search className="w-full sm:w-80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadProducts();
            }}
            className="flex gap-2"
          >
            <label htmlFor="market-search" className="visually-hidden">
              Search agricultural products and services
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                id="market-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search seeds, urea, drone..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Search
            </button>
          </form>
        </search>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter products by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            aria-pressed={category === cat}
            className={`min-h-9 rounded-full px-4 text-xs font-bold transition ${
              category === cat
                ? 'bg-emerald-800 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-emerald-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((prod) => (
          <article
            key={prod._id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
          >
            <div className="relative h-44 w-full">
              <SafeImage src={prod.imageUrl} alt={prod.name} className="h-full w-full object-cover" />
              <span className="absolute top-3 left-3 rounded-full bg-emerald-950/85 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                {prod.category}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{prod.supplier}</span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {prod.rating?.toFixed(1) || '4.8'}
                  </span>
                </div>
                <h2 className="mt-1.5 text-base font-bold text-slate-900">{prod.name}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{prod.description}</p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xl font-extrabold text-emerald-800">₹{prod.price.toLocaleString()}</span>
                    <span className="ml-1 text-xs text-slate-500">/ {prod.unit}</span>
                  </div>
                  <span
                    className={`text-xs font-bold ${prod.stock > 5 ? 'text-emerald-700' : 'text-rose-700'}`}
                  >
                    {prod.stock > 0 ? `${prod.stock} in stock` : 'Out of stock'}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={prod.stock <= 0}
                  onClick={() => openBooking(prod)}
                  className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:bg-slate-300"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  {prod.isService ? 'Book Service' : 'Buy Now'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Native <dialog> Booking Checkout Modal */}
      <ModalDialog
        open={Boolean(bookingProduct)}
        onClose={() => setBookingProduct(null)}
        title={bookingProduct ? `Complete Booking — ${bookingProduct.name}` : 'Book Resource'}
      >
        {bookingProduct && (
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-name" className="block text-xs font-bold text-slate-700">
                  Full Name *
                </label>
                <input
                  id="bk-name"
                  required
                  autoComplete="name"
                  value={bookingForm.customerName}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bk-phone" className="block text-xs font-bold text-slate-700">
                  Phone Number *
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={bookingForm.customerPhone}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-email" className="block text-xs font-bold text-slate-700">
                  Email *
                </label>
                <input
                  id="bk-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={bookingForm.customerEmail}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerEmail: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bk-qty" className="block text-xs font-bold text-slate-700">
                  Quantity (Max {bookingProduct.stock}) *
                </label>
                <input
                  id="bk-qty"
                  type="number"
                  min={1}
                  max={bookingProduct.stock}
                  required
                  value={bookingForm.quantity}
                  onChange={(e) => setBookingForm({ ...bookingForm, quantity: Number(e.target.value) })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            {farms.length > 0 && (
              <div>
                <label htmlFor="bk-farm" className="block text-xs font-bold text-slate-700">
                  Assign to Farm (optional)
                </label>
                <select
                  id="bk-farm"
                  value={bookingForm.farmId}
                  onChange={(e) => setBookingForm({ ...bookingForm, farmId: e.target.value })}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="">General Farm Delivery</option>
                  {farms.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.name} ({f.location})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="bk-address" className="block text-xs font-bold text-slate-700">
                Delivery / Field Address *
              </label>
              <textarea
                id="bk-address"
                rows={2}
                required
                autoComplete="street-address"
                value={bookingForm.deliveryAddress}
                onChange={(e) => setBookingForm({ ...bookingForm, deliveryAddress: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="bk-pay" className="block text-xs font-bold text-slate-700">
                Payment Method
              </label>
              <select
                id="bk-pay"
                value={bookingForm.paymentMethod}
                onChange={(e) => setBookingForm({ ...bookingForm, paymentMethod: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="UPI / Digital Pay">UPI / Digital Pay</option>
                <option value="Kisan Credit Card">Kisan Credit Card</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>

            {/* Itemized Pricing Breakdown */}
            <div className="rounded-xl bg-emerald-50 p-4 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>
                  Subtotal ({bookingForm.quantity} × ₹{bookingProduct.price.toLocaleString()})
                </span>
                <strong>₹{(bookingProduct.price * bookingForm.quantity).toLocaleString()}</strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-700">
                <span>Platform Logistics & Handling Fee</span>
                <strong>₹{CONVENIENCE_FEE}</strong>
              </div>
              <div className="mt-2 flex justify-between border-t border-emerald-200 pt-2 text-base font-extrabold text-emerald-950">
                <span>Server-Verified Total</span>
                <span>₹{(bookingProduct.price * bookingForm.quantity + CONVENIENCE_FEE).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookingProduct(null)}
                className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {submitting
                  ? 'Confirming...'
                  : `Confirm & Pay ₹${(bookingProduct.price * bookingForm.quantity + CONVENIENCE_FEE).toLocaleString()}`}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}

