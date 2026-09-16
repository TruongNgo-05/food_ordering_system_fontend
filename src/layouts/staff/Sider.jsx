import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChartOutlined,
  CalendarOutlined,
  CarOutlined,
  ShopOutlined,
  TableOutlined,
} from "@ant-design/icons";
import "../../assets/styles/layout/Sider.css";
import BrandLogo from "../../components/common/BrandLogo";

const staffMenuItems = [
  {
    id: 1,
    title: "Dashboard",
    path: "/staff",
    icon: BarChartOutlined,
  },
  {
    id: 2,
    title: "Quản lý bàn ăn",
    path: "/staff/table-restaurant",
    icon: TableOutlined,
  },
  {
    id: 3,
    title: "Đơn hàng tại nhà hàng",
    path: "/staff/orders-restaurant",
    icon: ShopOutlined,
  },
  {
    id: 4,
    title: "Đơn hàng online",
    path: "/staff/orders-online",
    icon: CarOutlined,
  },

  {
    id: 5,
    title: "Quản lý đặt bàn",
    path: "/staff/table-bookings",
    icon: CalendarOutlined,
  },
];

const Sider = ({ mobileOpen = false, onCloseMobile }) => {
  const location = useLocation();

  return (
    <aside className={`sider ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sider-content">
        <div className="sider-logo">
          <BrandLogo
            as={Link}
            to="/staff"
            className="sider-brand-logo"
            ariaLabel="JLER Sky Restaurant"
          />
        </div>

        <nav className="sider-menu">
          {staffMenuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`menu-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={() => {
                if (window.innerWidth <= 1024) onCloseMobile?.();
              }}
            >
              <span className="menu-icon">
                <item.icon />
              </span>
              <span className="menu-text">{item.title}</span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sider;
