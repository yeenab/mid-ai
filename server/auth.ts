import type { Request, Response, NextFunction } from "express";
import {
  clerkMiddleware,
  requireAuth,
  getAuth,
  AuthObject,
} from "@clerk/express";

import { PrismaClient } from "@prisma/client";

// dev hot reload compatibility
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export const authMiddleware = clerkMiddleware();

export const requireAuthMiddleware = requireAuth();

export function getAuthFromRequest(req: Request): AuthObject | null {
  return getAuth(req);
}

export function isAuthenticated(req: Request): boolean {
  const auth = getAuth(req);
  return !!auth?.userId;
}

export function getUserId(req: Request): string | null {
  const auth = getAuth(req);
  return auth?.userId || null;
}

export function getSessionId(req: Request): string | null {
  const auth = getAuth(req);
  return auth?.sessionId || null;
}

export async function getOrCreateUser(req: Request) {
  const clerkId = getUserId(req);
  if (!clerkId) return null;

  return prisma.user.upsert({
    where: { clerkId },
    update: {},
    create: { clerkId },
  });
}
