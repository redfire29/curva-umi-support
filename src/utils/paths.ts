const rawBase = import.meta.env.BASE_URL || "/curva-umi-support";
export const BASE_URL =
  rawBase === "/" ? "" : rawBase.replace(/\/+$/, "");

export function withBase(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_URL}${clean}`.replace(/\/+/g, "/");
}

export function localePath(locale: string, path: string): string {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  const prefix = locale === "ja" ? "" : `/${locale}`;
  let url = `${BASE_URL}${prefix}/${clean}`;
  if (!url.endsWith("/")) url += "/";
  return url.replace(/\/+/g, "/");
}
