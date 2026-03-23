import { ClerkExpressWithAuth, ClerkExpressRequireAuth } from "@clerk/express";

/**
 * Clerk middleware - Authenticates requests and attaches user data
 * Does NOT require authentication, but if present, validates the token
 * Use this for optional auth endpoints
 */
export const clerkAuthMiddleware = ClerkExpressWithAuth();

/**
 * Clerk middleware - Requires authentication
 * Rejects requests without valid Clerk session/token
 * Use this for protected endpoints
 */
export const clerkRequireAuthMiddleware = ClerkExpressRequireAuth();

/**
 * Get user info from Clerk request object
 * @param {object} req - Express request object with Clerk auth
 * @returns {object} User info with userId, email, username
 */
export function getUserFromRequest(req) {
  if (!req.auth) {
    return null;
  }

  return {
    userId: req.auth.userId,
    sessionId: req.auth.sessionId,
    email: req.auth?.claims?.email || null,
  };
}

/**
 * Check if user is authenticated in request
 * @param {object} req - Express request object
 * @returns {boolean} True if authenticated
 */
export function isAuthenticated(req) {
  return req.auth && req.auth.userId;
}

/**
 * Get Clerk user object from request
 * @param {object} req - Express request object
 * @returns {object} Clerk user object
 */
export function getClerkUser(req) {
  return req.user || null;
}
