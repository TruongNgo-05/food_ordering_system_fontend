import DashboardSider from "../common/DashboardSider";
import {
  BarChartOutlined,
  CalendarOutlined,
  CarOutlined,
  ShopOutlined,
  TableOutlined,
} from "@ant-design/icons";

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

const Sider = ({ mobileOpen = false, onCloseMobile }) => (
  <DashboardSider mobileOpen={mobileOpen} onCloseMobile={onCloseMobile} homePath="/staff" items={staffMenuItems} ariaLabel="JLER Sky Restaurant">

  </DashboardSider>
);

export default Sider;
