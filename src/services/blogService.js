import api from "./apiClient";

export default {
  get: () => api.get("/blog"),
  getAdmin: () => api.get("/admin/blog"),
  save: (document) => api.put("/admin/blog", document),
};
