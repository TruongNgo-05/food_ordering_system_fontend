import { useEffect, useState } from "react";
import Header from "./Header";
import Sider from "./Sider";
import { Outlet } from "react-router-dom";
import StaffChatButton from "../../components/staff/StaffChatButton";

const StaffLayouts = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="layout layout--dashboard">
      <Sider
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      {mobileMenuOpen ? (
        <button
          className="layout-overlay"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Đóng menu"
        />
      ) : null}
      <div className="main-content">
        <Header onMenuToggle={() => setMobileMenuOpen((prev) => !prev)} />
        <div className="content">
          <Outlet />
        </div>
      </div>
      <div className="no-print">
        <StaffChatButton />
      </div>
    </div>
  );
};

export default StaffLayouts;
