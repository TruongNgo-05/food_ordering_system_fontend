import AdminNotifications from "../../src/pages/admin/AdminNotifications";
import NotificationPopup from "../../src/components/customer/NotificationPopup";
import Dashboard from "../../src/pages/admin/Dashboard";
import AdminVouchers from "../../src/pages/admin/AdminVouchers";
import AdminPrintSettings from "../../src/pages/admin/AdminPrintSettings";
import Home from "../../src/pages/customer/Home";
import FoodReviews from "../../src/components/customer/FoodReviews";
import React from "react";
import { ToastContainer, toast } from "react-toastify";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { AuthContext } from "../../src/context/authContext";
import "../../src/styles/index.css";
import Cart from "../../src/pages/customer/Cart";
import { CustomerDataProvider } from "../../src/context/customerDataContext";
import Orders from "../../src/pages/customer/Orders";
import DeliveryAddressModal from "../../src/components/customer/DeliveryAddressModal";
import CustomerChatWidget from "../../src/components/customer/CustomerChatWidget";
import { PeopleWheelPicker } from "../../src/components/user/booking/BookingTableModal";
import StaffTableRestaurant from "../../src/pages/staff/StaffTableRestaurant";
import NotFound from "../../src/errors/NotFound";
import StaffOnlineOrders from "../../src/pages/staff/StaffOnlineOrders";
import StaffTableBookings from "../../src/pages/staff/StaffTableBookings";
import StaffRestaurantOrderHistory from "../../src/pages/staff/StaffRestaurantOrderHistory";
import AdminFoods from "../../src/pages/admin/AdminFoods";
import AdminUsers from "../../src/pages/admin/AdminUsers";
import AdminRefund from "../../src/pages/admin/AdminRefund";
import AdminOrder from "../../src/pages/admin/AdminOrder";
import AdminReviews from "../../src/pages/admin/AdminReviews";
import AdminBanners from "../../src/pages/admin/AdminBanners";
import AdminTable from "../../src/pages/admin/AdminTable";
import AdminBlog from "../../src/pages/admin/AdminBlog";
import Banner from "../../src/components/customer/Banner";

const params = new URLSearchParams(location.search);
const screen = params.get("screen");
const auth = {
  isLoggedIn: params.get("loggedIn") === "true",
  user: { fullName: "Khách kiểm thử", role: "CUSTOMER" },
  userFullName: "Khách kiểm thử",
};
function Fixture() {
  const [selected, setSelected] = React.useState(null);
  return (
    <MemoryRouter initialEntries={[params.get("route") || "/"]}>
      <AuthContext.Provider value={auth}>
        <div
          style={
            screen.startsWith("admin") || screen.startsWith("staff")
              ? { padding: 16 }
              : {}
          }
          className={
            screen.startsWith("admin") || screen.startsWith("staff")
              ? "console-ui"
              : "layout--customer"
          }
        >
          {screen === "admin-dashboard" && <Dashboard />}
          {screen === "admin-notifications" && <AdminNotifications />}
          {screen === "notification" && (
            <NotificationPopup isLoggedIn={auth.isLoggedIn} />
          )}
          {screen === "admin-vouchers" && <AdminVouchers />}
          {screen === "admin-print" && <AdminPrintSettings />}
          {screen === "home" && (
            <CustomerDataProvider>
              <Home />
            </CustomerDataProvider>
          )}
          {screen === "reviews" && (
            <FoodReviews itemId={1} fallbackRating={4.5} isLoggedIn={false} />
          )}
          {screen === "staff-online" && <StaffOnlineOrders />}
          {screen === "staff-bookings" && <StaffTableBookings />}
          {screen === "staff-history" && <StaffRestaurantOrderHistory />}
          {screen === "admin-foods" && <AdminFoods />}
          {screen === "admin-users" && <AdminUsers />}
          {screen === "admin-refunds" && <AdminRefund />}
          {screen === "admin-orders" && <AdminOrder />}
          {screen === "admin-reviews" && <AdminReviews />}
          {screen === "admin-banners" && <AdminBanners />}
          {screen === "admin-tables" && <AdminTable />}
          {screen === "admin-blog" && <AdminBlog />}
          {screen === "hero-fallback" && (
            <Banner
              data={[]}
              header={<nav>JLER SKY RESTAURANT</nav>}
              onViewMenu={() => {}}
            />
          )}
          {screen === "orders" && (
            <>
              <Orders />
              <button
                id="test-toast"
                onClick={() => toast.success("Đã cập nhật đơn hàng")}
              >
                Thông báo
              </button>
              <ToastContainer position="top-right" autoClose={false} />
            </>
          )}
          {screen === "cart" && (
            <CustomerDataProvider>
              <Cart />
            </CustomerDataProvider>
          )}
          {screen === "address" && (
            <DeliveryAddressModal
              open
              onCancel={() => {}}
              onSave={(value) => {
                window.lastAddress = value;
              }}
            />
          )}
          {screen === "wheel" && (
            <>
              <output id="selected">{selected}</output>
              <PeopleWheelPicker
                value={null}
                onChange={setSelected}
                onClose={() => {}}
              />
            </>
          )}
          {screen === "staff" && <StaffTableRestaurant />}
          {screen === "404" && <NotFound />}
          {screen === "floating" && (
            <>
              <div style={{ height: 2400, background: "#111" }}>
                Trang kiểm thử cuộn
              </div>
              <CustomerChatWidget />
            </>
          )}
        </div>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}
createRoot(document.getElementById("root")).render(<Fixture />);
