import { getDashboardStats } from '../services/dashboard.service.js';

export async function stats(_req, res, next) {
  try {
    const data = await getDashboardStats();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
