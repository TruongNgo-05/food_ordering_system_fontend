import { MenuOutlined } from "@ant-design/icons";
import UserProfileMenu from "../../components/common/UserProfileMenu";

export default function DashboardHeader({ onMenuToggle, fallbackName }) {
  return (
    <header className="header header--admin">
      <div className="header-left">
        <button className="menu-toggle-btn" onClick={onMenuToggle} aria-label="Mở menu">
          <MenuOutlined />
        </button>
      </div>
      <div className="header-right"><UserProfileMenu fallbackName={fallbackName} /></div>
    </header>
  );
}
