import { getSummary } from './dashboard.service.js';
import { parseMonthQuery } from './dashboard.schema.js';

export async function summary(req, res, next) {
  try {
    const period = parseMonthQuery(req.query);
    const data = await getSummary(req.user.id, period);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
