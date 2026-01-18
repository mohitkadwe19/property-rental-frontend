/**
 * Authorization utility functions
 * These are pure functions that can be easily unit tested
 */

import type { UserRole } from "../types";

/**
 * Check if a user is authenticated
 */
export function isUserAuthenticated(user: { id: string } | null): boolean {
  return user !== null && user.id !== undefined && user.id !== "";
}

/**
 * Check if a user has permission to access a route based on their role
 */
export function hasRolePermission(
  userRole: UserRole | undefined,
  allowedRoles: UserRole[],
): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}

/**
 * Get the dashboard route for a user based on their role
 */
export function getDashboardRoute(role: UserRole): string {
  const dashboardRoutes: Record<UserRole, string> = {
    owner: "/owner/dashboard",
    customer: "/",
    admin: "/admin/dashboard",
  };
  return dashboardRoutes[role];
}

/**
 * Check if a user can access owner-only features
 */
export function canAccessOwnerFeatures(role: UserRole | undefined): boolean {
  return role === "owner";
}

/**
 * Check if a user can access customer-only features
 */
export function canAccessCustomerFeatures(role: UserRole | undefined): boolean {
  return role === "customer";
}

/**
 * Check if a user can access admin-only features
 */
export function canAccessAdminFeatures(role: UserRole | undefined): boolean {
  return role === "admin";
}

/**
 * Validate user credentials format (basic validation)
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password meets minimum requirements
 */
export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}
