export function mediaUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  const source = value.trim();
  if (/^(https?:|blob:)/i.test(source)) return source;
  if (source.startsWith("/uploads/")) {
    const api = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
    return new URL(source, new URL(api, window.location.origin).origin).href;
  }
  if (source.startsWith("/") || source.startsWith("data:image/")) return source;
  return "";
}
