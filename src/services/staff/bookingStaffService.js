import api from "../apiClient";

const bookingStaffService = {
  getAllBooking: (params) =>
    api.get("/staff/table-reservations", {
      params,
    }),

  getDetailBooking: (id) => api.get(`/staff/table-reservations/${id}`),

  confirmBooking: (id) => api.put(`/staff/table-reservations/${id}/confirm`),

  cancelBooking: (id) => api.put(`/staff/table-reservations/${id}/cancel`),
};

export default bookingStaffService;
