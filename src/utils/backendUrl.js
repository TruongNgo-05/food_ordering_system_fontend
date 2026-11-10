// OAuth endpoints are at the backend root, outside /api.
export function backendBaseUrl(
  imageUrl = import.meta.env.VITE_IMG_URL,
  apiUrl = import.meta.env.VITE_API_URL,
) {
  return String(imageUrl?.trim() || apiUrl?.trim() || "http://localhost:8080")
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "");
}
