import api from "./apiClient";

export default {
  list: (params) => api.get("/refunds/admin", { params }),
  detail: (id) => api.get(`/refunds/admin/${id}`),
  complete: (id, body) => api.put(`/refunds/admin/${id}/complete`, body),
  forOrder: (id) => api.get(`/refunds/order/${id}`),
  request: (id, body) => api.post(`/refunds/order/${id}`, body),
};
