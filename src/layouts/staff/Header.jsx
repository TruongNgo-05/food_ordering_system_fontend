import DashboardHeader from "../common/DashboardHeader";

export default function Header({ onMenuToggle }) {
  return <DashboardHeader onMenuToggle={onMenuToggle} fallbackName="Nhân viên" />;
}
