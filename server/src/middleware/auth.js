import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'ecom_cart_dev_secret_change_in_production_2026';

export const signToken = (userId) => jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });

async function resolveUser(req) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  const decoded = jwt.verify(header.slice(7).trim(), getJwtSecret());
  return User.findById(decoded.id).select('-passwordHash');
}

export async function optionalAuth(req, _res, next) {
  try {
    const user = await resolveUser(req);
    if (user) req.user = user;
  } catch {
    // Guest fallback on missing/invalid token
  }
  next();
}

export async function protect(req, res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) return res.status(401).json({ message: 'Authentication required' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin privileges required' });
  next();
}
