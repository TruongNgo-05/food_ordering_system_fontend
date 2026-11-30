import Header from "./Header";
import Sider from "./Sider";
import DashboardLayout from "../common/DashboardLayout";
import StaffChatButton from "../../components/staff/StaffChatButton";

export default function StaffLayouts() {
  return <DashboardLayout Header={Header} Sider={Sider}><div className="no-print"><StaffChatButton /></div></DashboardLayout>;
}
