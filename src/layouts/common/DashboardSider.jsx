import { Link, useLocation } from "react-router-dom";
import BrandLogo from "../../components/common/BrandLogo";

export default function DashboardSider({ mobileOpen = false, onCloseMobile, homePath, items, children, ariaLabel }) {
  const { pathname } = useLocation();
  return (
    <aside className={`sider ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sider-content">
        <div className="sider-logo">
          <BrandLogo as={Link} to={homePath} className="sider-brand-logo" ariaLabel={ariaLabel} />
        </div>
        <nav className="sider-menu">
          {items.map((item) => (
            <Link key={item.id} to={item.path} className={`menu-item ${pathname === item.path ? "active" : ""}`}
              onClick={() => { if (window.innerWidth <= 1024) onCloseMobile?.(); }}>
              <span className="menu-icon"><item.icon /></span>
              <span className="menu-text">{item.title}</span>
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </aside>
  );
}
