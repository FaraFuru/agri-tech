import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import recordAudit from '../utils/auditLogger.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  region: user.region,
  specialization: user.specialization,
  isVerified: user.isVerified,
  preferredLanguage: user.preferredLanguage,
  createdAt: user.createdAt,
});

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, address, region, specialization, preferredLanguage } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Prevent arbitrary self-registration as admin
    const allowedSelfRoles = ['farmer', 'expert'];
    const safeRole = allowedSelfRoles.includes(role) ? role : 'farmer';

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: safeRole,
      phone: phone || '',
      address: address || '',
      region: region || 'Hyderabad, Telangana',
      specialization: safeRole === 'expert' ? specialization || 'Agronomy & Crop Protection' : '',
      isVerified: safeRole === 'farmer',
      preferredLanguage: ['en', 'id', 'hi'].includes(preferredLanguage) ? preferredLanguage : 'en',
    });

    await recordAudit({
      actor: user,
      action: 'USER_REGISTERED',
      targetType: 'User',
      targetId: user._id,
      details: `New ${user.role} account registered: ${user.email}`,
    });

    return res.status(201).json({
      user: sanitizeUser(user),
      token: signToken(user._id),
    });
  } catch (error) {
    return next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.json({
      user: sanitizeUser(user),
      token: signToken(user._id),
    });
  } catch (error) {
    return next(error);
  }
};

export const getProfile = async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'address', 'region', 'specialization', 'preferredLanguage'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.json({ user: sanitizeUser(updated) });
  } catch (error) {
    return next(error);
  }
};

