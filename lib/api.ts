export function apiUrl(path: string) {
  const base = process.env.API_BASE_URL;
  if (!base) throw new Error("Configure API_BASE_URL");
  return new URL(path, base).toString();
}
export async function catalogue(query: string) {
  const res = await fetch(apiUrl("/api/v1/resources?" + query), {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Catalogue unavailable");
  return (await res.json()) as import("./model").Catalogue;
}
