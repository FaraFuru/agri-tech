import { Printer, Receipt, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState(null);

  const loadBookings = () => {
    setLoading(true);
    api
      .get('/bookings')
      .then((res) => setBookings(res.data.bookings || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bk) => {
    if (!window.confirm(`Cancel booking ${bk.bookingCode}? Stock will be restored automatically.`)) return;
    try {
      await api.patch(`/bookings/${bk._id}/status`, { status: 'cancelled' });
      toast.success('Booking cancelled and stock restored');
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking');
    }
  };

  const statusBadge = (st) => {
    if (st === 'delivered') return 'bg-emerald-100 text-emerald-900';
    if (st === 'on the way') return 'bg-sky-100 text-sky-900';
    if (st === 'confirmed') return 'bg-teal-100 text-teal-900';
    if (st === 'cancelled') return 'bg-rose-100 text-rose-900';
    return 'bg-amber-100 text-amber-950';
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Bookings & Orders</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track agricultural product deliveries, scheduled field services, and print verified digital booking receipts.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          Loading bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          You have no bookings yet. Visit the Marketplace to order seeds, sensors, or field services.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((bk) => (
            <article
              key={bk._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs md:flex-row md:items-center"
            >
              <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Booking ID</span>
                  <p className="font-mono text-sm font-bold text-emerald-900">{bk.bookingCode}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Resource / Service</span>
                  <p className="text-sm font-bold text-slate-900">{bk.product?.name || 'Item'}</p>
                  <p className="text-xs text-slate-500">{bk.product?.category}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Booking Date</span>
                  <p className="text-sm font-medium text-slate-800">
                    {new Date(bk.bookingDate || bk.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Qty & Total</span>
                  <p className="text-sm font-extrabold text-slate-900">
                    {bk.quantity} × ₹{bk.unitPrice} = ₹{bk.totalAmount?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Status</span>
                  <p className="mt-1">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusBadge(bk.status)}`}>
                      {bk.status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setReceipt(bk)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                >
                  <Receipt className="h-4 w-4" aria-hidden="true" />
                  Digital Receipt
                </button>
                {bk.status !== 'delivered' && bk.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(bk)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-200"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Printable Digital Receipt Native Dialog */}
      <ModalDialog
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Verified Digital AgriTech Receipt"
      >
        {receipt && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                    AgriTech Official Fulfillment Voucher
                  </p>
                  <p className="font-mono text-lg font-extrabold text-slate-900">{receipt.bookingCode}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusBadge(receipt.status)}`}>
                  {receipt.status}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="font-bold text-slate-500">Customer</dt>
                <dd className="font-semibold text-slate-900">{receipt.customerName}</dd>
              </div>
              <div>
                <dt className="font-bold text-slate-500">Phone</dt>
                <dd className="font-semibold text-slate-900">{receipt.customerPhone}</dd>
              </div>
              <div className="col-span-2">
                <dt className="font-bold text-slate-500">Delivery / Field Address</dt>
                <dd className="font-semibold text-slate-900">{receipt.deliveryAddress}</dd>
              </div>
              <div>
                <dt className="font-bold text-slate-500">Payment Method</dt>
                <dd className="font-semibold text-slate-900">{receipt.paymentMethod}</dd>
              </div>
              <div>
                <dt className="font-bold text-slate-500">Booking Date</dt>
                <dd className="font-semibold text-slate-900">
                  {new Date(receipt.bookingDate || receipt.createdAt).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-200 p-4 text-sm">
              <div className="flex justify-between">
                <span>
                  {receipt.product?.name} ({receipt.quantity} × ₹{receipt.unitPrice})
                </span>
                <strong>₹{(receipt.quantity * receipt.unitPrice).toLocaleString()}</strong>
              </div>
              <div className="mt-1 flex justify-between text-slate-600">
                <span>Handling & Logistics Fee</span>
                <span>₹{receipt.convenienceFee}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-emerald-900">
                <span>Total Paid (Server Verified)</span>
                <span>₹{receipt.totalAmount?.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print Receipt
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

