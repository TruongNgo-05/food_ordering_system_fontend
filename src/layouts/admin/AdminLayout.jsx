import Header from "./Header";
import Sider from "./Sider";
import DashboardLayout from "../common/DashboardLayout";

export default function AdminLayouts() {
  return <DashboardLayout Header={Header} Sider={Sider} />;
}
