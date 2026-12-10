import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Product from '../models/Product.js';
import recordAudit from '../utils/auditLogger.js';

const CONVENIENCE_FEE = 45;

export const getBookings = async (req, res, next) => {
  try {
    const filter = req.user.role === 'farmer' ? { user: req.user._id } : {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('product', 'name category price unit imageUrl supplier isService')
      .populate('farm', 'name location')
      .populate('user', 'name email phone region')
      .sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
};

export const createBooking = async (req, res, next) => {
  try {
    const {
      productId,
      farmId,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      quantity = 1,
      scheduledDate,
      paymentMethod,
      notes,
    } = req.body;

    const qty = Number(quantity);
    if (!productId || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Valid productId and positive integer quantity are required' });
    }

    // Atomic conditional stock decrement to prevent overselling race conditions
    const product = await Product.findOneAndUpdate(
      { _id: productId, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { new: true }
    );

    if (!product) {
      const exists = await Product.findById(productId);
      if (!exists) {
        return res.status(404).json({ message: 'Selected agricultural product or service not found' });
      }
      return res.status(409).json({
        message: `Insufficient stock for "${exists.name}". Available: ${exists.stock}`,
      });
    }

    // Authoritative server-side pricing calculation (never trust client totalAmount)
    const unitPrice = product.price;
    const convenienceFee = CONVENIENCE_FEE;
    const totalAmount = unitPrice * qty + convenienceFee;

    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const bookingCode = `AGR-${new Date().getFullYear()}-${suffix}-${String(Date.now()).slice(-4)}`;

    const booking = await Booking.create({
      bookingCode,
      user: req.user._id,
      product: product._id,
      farm: farmId || null,
      customerName: (customerName || req.user.name).trim(),
      customerEmail: (customerEmail || req.user.email).trim(),
      customerPhone: (customerPhone || req.user.phone || '+91 9876543210').trim(),
      deliveryAddress: (deliveryAddress || req.user.address || req.user.region || 'Farm Gate Delivery').trim(),
      quantity: qty,
      unitPrice,
      convenienceFee,
      totalAmount,
      scheduledDate: scheduledDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'confirmed',
      paymentMethod: paymentMethod || 'UPI / Digital Pay',
      notes: notes || '',
    });

    await recordAudit({
      actor: req.user,
      action: 'BOOKING_CREATED',
      targetType: 'Booking',
      targetId: booking._id,
      details: `Order ${booking.bookingCode}: ${qty}x ${product.name} = ₹${totalAmount}`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('product', 'name category price unit imageUrl supplier isService')
      .populate('farm', 'name location')
      .populate('user', 'name email phone region');

    return res.status(201).json({ booking: populated });
  } catch (error) {
    return next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'confirmed', 'on the way', 'delivered', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Farmers may only cancel their own non-delivered bookings
    if (req.user.role === 'farmer') {
      if (booking.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Forbidden: cannot modify another user’s booking' });
      }
      if (status !== 'cancelled') {
        return res.status(403).json({ message: 'Forbidden: farmers can only cancel active bookings' });
      }
      if (booking.status === 'delivered') {
        return res.status(409).json({ message: 'Delivered orders cannot be cancelled' });
      }
    }

    const previousStatus = booking.status;
    if (previousStatus === 'cancelled' && status === 'cancelled') {
      return res.status(409).json({ message: 'Booking is already cancelled' });
    }

    booking.status = status;
    await booking.save();

    // Atomic inventory restoration if newly cancelled
    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      await Product.findByIdAndUpdate(booking.product, { $inc: { stock: booking.quantity } });
    }

    await recordAudit({
      actor: req.user,
      action: 'BOOKING_STATUS_UPDATED',
      targetType: 'Booking',
      targetId: booking._id,
      details: `Booking ${booking.bookingCode} changed from ${previousStatus} to ${status}`,
    });

    const populated = await Booking.findById(booking._id)
      .populate('product', 'name category price unit imageUrl supplier isService')
      .populate('farm', 'name location')
      .populate('user', 'name email phone region');

    return res.json({ booking: populated });
  } catch (error) {
    return next(error);
  }
};

