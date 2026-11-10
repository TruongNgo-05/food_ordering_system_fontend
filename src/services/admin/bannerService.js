import api from "../apiClient";

const bannerService = {
  getBannerAdmin: (params) => api.get("/admin/banner", { params }),

  createBanner: (data) => api.post("/admin/banner", data),

  updateBanner: (id, data) => api.put(`/admin/banner/${id}`, data),

  deleteBanner: (id) => api.delete(`/admin/banner/${id}`),
};
export default bannerService;
