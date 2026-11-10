import { Link, useLocation } from "react-router-dom";
import {
  AppstoreOutlined,
  BarChartOutlined,
  CustomerServiceOutlined,
  FileTextOutlined,
  PictureOutlined,
  ReadOutlined,
  RollbackOutlined,
  StarOutlined,
  TableOutlined,
  TagOutlined,
  TeamOutlined,
  CoffeeOutlined,
  BellOutlined,
} from "@ant-design/icons";
import BrandLogo from "../../components/common/BrandLogo";

const adminMenuItems = [
  {
    id: 1,
    title: "Dashboard",
    path: "/admin",
    icon: BarChartOutlined,
  },
  {
    id: 2,
    title: "Quản lý người dùng",
    path: "/admin/user",
    icon: TeamOutlined,
  },
  {
    id: 3,
    title: "Quản lý món ăn",
    path: "/admin/foods",
    icon: CoffeeOutlined,
  },
  {
    id: 4,
    title: "Quản lý danh mục",
    path: "/admin/categories",
    icon: AppstoreOutlined,
  },
  {
    id: 5,
    title: "Quản lý khuyến mãi",
    path: "/admin/vouchers",
    icon: TagOutlined,
  },
  {
    id: 6,
    title: "Quản lý banner",
    path: "/admin/banners",
    icon: PictureOutlined,
  },
  {
    id: 7,
    title: "Quản lý Bàn",
    path: "/admin/tables",
    icon: TableOutlined,
  },
  {
    id: 8,
    title: "Quản lý đánh giá",
    path: "/admin/reviews",
    icon: StarOutlined,
  },
  {
    id: 9,
    title: "Quản lý Blog",
    path: "/admin/blog",
    icon: ReadOutlined,
  },
  {
    id: 10,
    title: "Quản lý hỗ trợ",
    path: "/admin/support",
    icon: CustomerServiceOutlined,
  },
  {
    id: 11,
    title: "Xem đơn hàng",
    path: "/admin/orders",
    icon: FileTextOutlined,
  },
  {
    id: 12,
    title: "Đơn hàng hoàn tiền",
    path: "/admin/refund",
    icon: RollbackOutlined,
  },
  {
    id: 13,
    title: "Quản lý phần in",
    path: "/admin/print-settings",
    icon: FileTextOutlined,
  },
  {
    id: 14,
    title: "Quản lý thông báo",
    path: "/admin/notifications",
    icon: BellOutlined,
  },
];

const Sider = ({ mobileOpen = false, onCloseMobile }) => {
  const location = useLocation();

  return (
    <aside className={`sider ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sider-content">
        <div className="sider-logo">
          <BrandLogo as={Link} to="/admin" className="sider-brand-logo" />
        </div>

        <nav className="sider-menu">
          {adminMenuItems.map((item) => (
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
