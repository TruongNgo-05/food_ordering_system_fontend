import api from "../apiClient";

const tablesStaffService = {
  // =========================
  // SƠ ĐỒ BÀN
  // =========================

  history() {
    return api.get("/staff/table-sessions/history");
  },
  markServed(tableId, sessionId, itemId) {
    return api.put(
      `/staff/tables/${tableId}/sessions/${sessionId}/items/${itemId}/served`,
    );
  },
  getSession(tableId) {
    return api.get(`/staff/tables/${tableId}/session`);
  },
  moveTable(tableId, targetId) {
    return api.put(`/staff/tables/${tableId}/move/${targetId}`);
  },
  getAllTableStaff() {
    return api.get("/staff/tables");
  },

  // =========================
  // ĐẶT BÀN - CHECK IN
  // =========================

  checkInReservation(id) {
    return api.put(`/staff/table-reservations/${id}/check-in`);
  },

  completeReservation(id) {
    return api.put(`/staff/table-reservations/${id}/complete`);
  },

  // =========================
  // KHÁCH VÃNG LAI
  // =========================
  receiveCustomer(tableId, data) {
    return api.put(`/staff/tables/${tableId}/receive`);
  },

  cancelReceive(tableId) {
    return api.put(`/staff/tables/${tableId}/cancel-receive`);
  },

  // =========================
  // THANH TOÁN BÀN
  // =========================

  checkoutTable(tableId, data) {
    return api.put(`/staff/tables/${tableId}/checkout`, data);
  },
};

export default tablesStaffService;
