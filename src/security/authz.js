// ── Authorization: role + ownership checks ───────────────────────────────────
// Every protected action in App.jsx goes through these helpers. Hiding a
// button is NOT security — the handler re-checks role and ownership at the
// moment the mutation runs (mirroring backend middleware: auth → role → owner).

import { TRANSITIONS } from '../data.js';

export const isCustomer = (u) => u?.role === 'customer';
export const isProvider = (u) => u?.role === 'provider';
export const isAdmin = (u) => u?.role === 'admin';

export const hasRole = (user, roles) => Boolean(user && roles.includes(user.role));

export function canAccessDashboard(user, role) {
  return hasRole(user, [role]);
}

/** Does this user own/interact with the booking in its own capacity? */
export function ownsBooking(user, booking) {
  if (!user || !booking) return false;
  if (user.role === 'customer') return user.email === booking.customerId;
  if (user.role === 'provider') return user.providerId === booking.providerId;
  return false; // admins monitor; they do not own bookings
}

/**
 * May `user` move `booking` to status `to`?
 * - Provider: only own bookings, only valid lifecycle transitions.
 * - Customer: only own bookings, and only cancellations (Requested/Accepted).
 * - Admin: read-only for the lifecycle (no status mutation).
 */
export function canMutateBookingStatus(user, booking, to) {
  if (!user || !booking) return false;
  if (!TRANSITIONS[booking.status]?.includes(to)) return false;
  if (user.role === 'provider') return user.providerId === booking.providerId;
  if (user.role === 'customer') return to === 'Cancelled' && user.email === booking.customerId;
  return false;
}

/** May `user` modify this provider profile (services, prices, availability)? */
export function canEditProviderProfile(user, providerId) {
  return Boolean(user && user.role === 'provider' && user.providerId === providerId);
}

export const canApproveProviders = (u) => isAdmin(u);
export const canManageUsers = (u) => isAdmin(u);
export const canResolveComplaints = (u) => isAdmin(u);
export const canManageCategories = (u) => isAdmin(u);

/** Reviews: booking's own customer, booking completed, not yet reviewed. */
export function canReview(user, booking, existingReviews) {
  if (!user || !booking) return false;
  if (user.role !== 'customer' || user.email !== booking.customerId) return false;
  if (booking.status !== 'Completed') return false;
  return !existingReviews.some((r) => r.bookingId === booking.id);
}

/** Complaints: booking's own customer, booking in a discussable state. */
export function canComplain(user, booking) {
  if (!user || !booking || user.role !== 'customer') return false;
  return user.email === booking.customerId && ['Accepted', 'In Progress', 'Completed'].includes(booking.status);
}
