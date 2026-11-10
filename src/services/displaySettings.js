import api from "./apiClient";

export const getDisplaySettings = (key, admin = false) =>
  api
    .get(`${admin ? "/admin" : ""}/display-settings/${key}`)
    .then((r) => r.data);
export const saveDisplaySettings = (key, data) =>
  api.put(`/admin/display-settings/${key}`, data).then((r) => r.data);
export const deleteNotification = () =>
  api.delete("/admin/display-settings/notification");
