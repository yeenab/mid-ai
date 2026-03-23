// Clerk authentication setup for Express
// Drop-in and forget solution for auth with Clerk

import type { Request, Response, NextFunction } from "express";
import { clerkMiddleware, requireAuth, getAuth, AuthObject } from "@clerk/express";

/**
 * Clerk middleware - Authenticates requests and attaches auth data
 * Does NOT require authentication, but if present, validates the session
 * Use this globally or for optional auth endpoints
 * 
 * Attaches `req.auth` with userId, sessionId, claims, etc.
 */
export const authMiddleware = clerkMiddleware();

/**
 * Clerk middleware - Requires authentication
 * Redirects unauthenticated requests to sign-in page (or returns 401)
 * Use this for protected routes
 */
export const requireAuthMiddleware = requireAuth();

/**
 * Get authentication info from request
 * Must be used after clerkMiddleware is applied
 */
export function getAuthFromRequest(req: Request): AuthObject | null {
  return getAuth(req);
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(req: Request): boolean {
  const auth = getAuth(req);
  return !!auth?.userId;
}

/**
 * Get user ID from request
 */
export function getUserId(req: Request): string | null {
  const auth = getAuth(req);
  return auth?.userId || null;
}

/**
 * Get session ID from request
 */
export function getSessionId(req: Request): string | null {
  const auth = getAuth(req);
  return auth?.sessionId || null;
}
