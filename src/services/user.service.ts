import api from "./api";
import type { User, AuthUser } from "../types";

export const userService = {
  async getAll(): Promise<AuthUser[]> {
    const { data: users } = await api.get<User[]>("/users");
    return users.map(({ password: _, ...user }) => user);
  },

  async getById(id: string): Promise<AuthUser> {
    const { data: user } = await api.get<User>(`/users/${id}`);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...authUser } = user;
    return authUser;
  },

  async getByRole(role: "owner" | "customer" | "admin"): Promise<AuthUser[]> {
    const { data: users } = await api.get<User[]>("/users", {
      params: { role },
    });
    return users.map(({ password: _, ...user }) => user);
  },

  async toggleActive(id: string, isActive: boolean): Promise<AuthUser> {
    const { data: user } = await api.patch<User>(`/users/${id}`, { isActive });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...authUser } = user;
    return authUser;
  },

  async update(id: string, data: Partial<User>): Promise<AuthUser> {
    const { data: user } = await api.patch<User>(`/users/${id}`, data);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...authUser } = user;
    return authUser;
  },
};
