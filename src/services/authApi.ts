import { api, http, isUnauthorized } from "@/lib/api";
import type { User } from "@/types/user.type";
export async function currentUser(signal?: AbortSignal) {
  try {
    return await api<User>("/users/me", signal);
  } catch (error) {
    if (isUnauthorized(error)) return null;
    throw error;
  }
}
export async function signIn(email: string, password: string) {
  await http.post("/auth/sign-in/email", { email, password });
}
export async function register(name: string, email: string, password: string) {
  await http.post("/auth/sign-up/email", { name, email, password });
}
export async function signOut() {
  await http.post("/auth/sign-out");
}
