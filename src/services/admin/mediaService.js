import api from "../apiClient";

export async function uploadImage(file, folder = "banners") {
  const data = new FormData();
  data.append("file", file);
  const response = await api.post("/admin/media/images", data, {
    params: { folder },
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data?.url;
}
