import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

export default function DashboardLayout({ Header, Sider, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1024px)");
    const onChange = () => { if (!media.matches) setMobileMenuOpen(false); };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="layout layout--dashboard">
      <Sider mobileOpen={mobileMenuOpen} onCloseMobile={closeMenu} />
      {mobileMenuOpen && (
        <button className="layout-overlay" onClick={closeMenu} aria-label="Đóng menu" />
      )}
      <div className="main-content">
        <Header onMenuToggle={() => setMobileMenuOpen((open) => !open)} />
        <div className="content"><Outlet /></div>
      </div>
      {children}
    </div>
  );
}
