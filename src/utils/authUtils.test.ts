import { describe, it, expect } from "vitest";
import {
  isUserAuthenticated,
  hasRolePermission,
  getDashboardRoute,
  canAccessOwnerFeatures,
  canAccessCustomerFeatures,
  canAccessAdminFeatures,
  isValidEmail,
  isValidPassword,
} from "./authUtils";

describe("isUserAuthenticated", () => {
  it("returns true for valid user with id", () => {
    expect(isUserAuthenticated({ id: "user-123" })).toBe(true);
  });

  it("returns false for null user", () => {
    expect(isUserAuthenticated(null)).toBe(false);
  });

  it("returns false for user with empty id", () => {
    expect(isUserAuthenticated({ id: "" })).toBe(false);
  });
});

describe("hasRolePermission", () => {
  it("returns true when user role is in allowed roles", () => {
    expect(hasRolePermission("owner", ["owner", "admin"])).toBe(true);
  });

  it("returns false when user role is not in allowed roles", () => {
    expect(hasRolePermission("customer", ["owner", "admin"])).toBe(false);
  });

  it("returns false when user role is undefined", () => {
    expect(hasRolePermission(undefined, ["owner"])).toBe(false);
  });

  it("returns true for admin accessing admin-only routes", () => {
    expect(hasRolePermission("admin", ["admin"])).toBe(true);
  });

  it("returns true when all roles are allowed", () => {
    expect(hasRolePermission("customer", ["owner", "customer", "admin"])).toBe(
      true,
    );
  });
});

describe("getDashboardRoute", () => {
  it("returns owner dashboard for owner role", () => {
    expect(getDashboardRoute("owner")).toBe("/owner/dashboard");
  });

  it("returns home page for customer role", () => {
    expect(getDashboardRoute("customer")).toBe("/");
  });

  it("returns admin dashboard for admin role", () => {
    expect(getDashboardRoute("admin")).toBe("/admin/dashboard");
  });
});

describe("canAccessOwnerFeatures", () => {
  it("returns true for owner role", () => {
    expect(canAccessOwnerFeatures("owner")).toBe(true);
  });

  it("returns false for customer role", () => {
    expect(canAccessOwnerFeatures("customer")).toBe(false);
  });

  it("returns false for admin role", () => {
    expect(canAccessOwnerFeatures("admin")).toBe(false);
  });

  it("returns false for undefined role", () => {
    expect(canAccessOwnerFeatures(undefined)).toBe(false);
  });
});

describe("canAccessCustomerFeatures", () => {
  it("returns true for customer role", () => {
    expect(canAccessCustomerFeatures("customer")).toBe(true);
  });

  it("returns false for owner role", () => {
    expect(canAccessCustomerFeatures("owner")).toBe(false);
  });

  it("returns false for admin role", () => {
    expect(canAccessCustomerFeatures("admin")).toBe(false);
  });

  it("returns false for undefined role", () => {
    expect(canAccessCustomerFeatures(undefined)).toBe(false);
  });
});

describe("canAccessAdminFeatures", () => {
  it("returns true for admin role", () => {
    expect(canAccessAdminFeatures("admin")).toBe(true);
  });

  it("returns false for owner role", () => {
    expect(canAccessAdminFeatures("owner")).toBe(false);
  });

  it("returns false for customer role", () => {
    expect(canAccessAdminFeatures("customer")).toBe(false);
  });

  it("returns false for undefined role", () => {
    expect(canAccessAdminFeatures(undefined)).toBe(false);
  });
});

describe("isValidEmail", () => {
  it("returns true for valid email", () => {
    expect(isValidEmail("test@example.com")).toBe(true);
  });

  it("returns true for email with subdomain", () => {
    expect(isValidEmail("user@mail.example.com")).toBe(true);
  });

  it("returns false for email without @", () => {
    expect(isValidEmail("testexample.com")).toBe(false);
  });

  it("returns false for email without domain", () => {
    expect(isValidEmail("test@")).toBe(false);
  });

  it("returns false for empty string", () => {
    expect(isValidEmail("")).toBe(false);
  });

  it("returns false for email with spaces", () => {
    expect(isValidEmail("test @example.com")).toBe(false);
  });
});

describe("isValidPassword", () => {
  it("returns true for password with 6+ characters", () => {
    expect(isValidPassword("password123")).toBe(true);
  });

  it("returns true for password with exactly 6 characters", () => {
    expect(isValidPassword("123456")).toBe(true);
  });

  it("returns false for password with less than 6 characters", () => {
    expect(isValidPassword("12345")).toBe(false);
  });

  it("returns false for empty password", () => {
    expect(isValidPassword("")).toBe(false);
  });
});
