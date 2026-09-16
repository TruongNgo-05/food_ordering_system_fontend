import api from "../apiClient";

const tablesStaffService = {
  // =========================
  // SƠ ĐỒ BÀN
  // =========================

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

  checkoutTable(tableId) {
    return api.put(`/staff/tables/${tableId}/checkout`);
  },
};

export default tablesStaffService;
