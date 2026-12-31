import { dispatch } from "./backend/dispatch";
export function apiUrl(path: string) {
  return path;
}
export async function backendFetch(
  path: string,
  options: RequestInit & { next?: { revalidate: number } } = {},
) {
  return dispatch(path, options);
}
export async function catalogue(query: string) {
  const res = await backendFetch("/api/v1/resources?" + query);
  if (!res.ok) throw new Error("Catalogue unavailable");
  return (await res.json()) as import("./model").Catalogue;
}
