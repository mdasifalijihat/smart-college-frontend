import axios from "axios";
import { env } from "./env";
export const http = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  timeout: 15000,
});
export async function api<T>(path: string, signal?: AbortSignal) {
  return (await http.get<{ data: T }>(path, { signal })).data.data;
}
export async function write(
  method: "post" | "put" | "patch" | "delete",
  path: string,
  data?: unknown,
) {
  await http.request({ method, url: path, data });
}
export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data;
    return (
      body?.errorSources?.[0]?.message ??
      body?.message ??
      (error.response
        ? error.message
        : "Cannot reach the college API. Check the backend connection.")
    );
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}
export const isUnauthorized = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 401;
