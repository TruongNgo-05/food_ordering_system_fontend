import api from "../apiClient";

const staffDashboardService = {
  getDashboard: () => {
    return api.get("/staff/dashboard");
  },
};

export default staffDashboardService;
