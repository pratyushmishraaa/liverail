import { rateLimit } from 'express-rate-limit';

/*
  Two limiters:
  1. searchLimiter  — tight, applied to /api/trains?q= (search is expensive quota-wise)
  2. apiLimiter     — broad, applied to all other /api/* routes

  These protect our own quota from being drained by visitors, as required by the doc.
  Values are intentionally conservative for a free-plan deployment.
  Raise the limits once you move to the Developer plan.
*/

export const searchLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 10,              // 10 searches per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many search requests. Please wait a minute.' },
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 60,              // 60 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
});
