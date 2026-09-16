import React from "react";
import { MenuOutlined } from "@ant-design/icons";
import "../../assets/styles/layout/Header.css";
import UserProfileMenu from "../../components/common/UserProfileMenu";

const Header = ({ onMenuToggle }) => {
  return (
    <header className="header header--admin">
      <div className="header-left">
        <button
          className="menu-toggle-btn"
          onClick={onMenuToggle}
          aria-label="Mở menu"
        >
          <MenuOutlined />
        </button>
      </div>

      <div className="header-right">
        <UserProfileMenu fallbackName="Nhân viên" />
      </div>
    </header>
  );
};

export default Header;
