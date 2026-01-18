import api from "./api";
import type { User, AuthUser, LoginForm, RegisterForm } from "../types";

export const authService = {
  async login(credentials: LoginForm): Promise<AuthUser | null> {
    const { data: users } = await api.get<User[]>("/users", {
      params: {
        email: credentials.email,
        password: credentials.password,
      },
    });

    if (users.length === 0) {
      throw new Error("Invalid email or password");
    }

    const user = users[0];
    if (!user.isActive) {
      throw new Error("Account is deactivated");
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...authUser } = user;
    return authUser;
  },

  async register(data: RegisterForm): Promise<AuthUser> {
    // Check if email already exists
    const { data: existingUsers } = await api.get<User[]>("/users", {
      params: { email: data.email },
    });

    if (existingUsers.length > 0) {
      throw new Error("Email already registered");
    }

    const newUser: Omit<User, "id"> = {
      ...data,
      avatar: `https://i.pravatar.cc/150?u=${data.email}`,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const { data: createdUser } = await api.post<User>("/users", newUser);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...authUser } = createdUser;
    return authUser;
  },

  async getUserById(id: string): Promise<AuthUser | null> {
    const { data: user } = await api.get<User>(`/users/${id}`);
    if (!user) return null;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...authUser } = user;
    return authUser;
  },
};
