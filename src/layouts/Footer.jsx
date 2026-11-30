import BrandLogo from "../components/common/BrandLogo";

const Footer = ({ renderText = (_key, value) => value }) => {
  return (
    <footer className="app-footer">
      <div className="app-footer-container">
        <div className="app-footer-top">
          {/* Logo */}
          <div className="app-footer-brand">
            <BrandLogo fixed as="a" href="/home" className="footer-logo" />

            <p className="app-footer-desc">
              {renderText(
                "footer.description",
                "Tận hưởng vẻ đẹp toàn cảnh Hà Nội từ tầng cao cùng những món ăn mang đậm bản sắc Việt Nam, được chế biến tinh tế trong không gian sang trọng và hiện đại.",
              )}
            </p>
          </div>

          {/* Giờ mở cửa */}
          <div className="app-footer-column">
            <h5>{renderText("footer.hoursLabel", "Giờ mở cửa")}</h5>

            <div className="footer-info">
              <span>{renderText("footer.daily", "Hàng ngày")}</span>
              <p>{renderText("footer.hours", "08:00 - 23:50")}</p>
            </div>

            <div className="footer-info">
              <span>{renderText("footer.foodLabel", "Phục vụ món ăn")}</span>
              <p>{renderText("footer.foodHours", "11:00 - 22:00")}</p>
            </div>
          </div>

          {/* Liên hệ */}
          <div className="app-footer-column">
            <h5>{renderText("footer.contact", "Liên hệ")}</h5>

            <a href="tel:+84389582843">
              {renderText("footer.phone", "(+84) 389 582 843")}
            </a>

            <a
              href="https://zalo.me/0389582843"
              target="_blank"
              rel="noreferrer"
            >
              {renderText("footer.zalo", "Zalo")}
            </a>

            <a
              href="https://maps.app.goo.gl/BmNLUiEoo7PGbsHm6"
              target="_blank"
              rel="noreferrer"
            >
              {renderText("footer.maps", "Google Maps")}
            </a>
          </div>
        </div>

        <div className="app-footer-bottom">
          <span>
            © {new Date().getFullYear()} JLER Sky Restaurant. All Rights
            Reserved.
          </span>

          <span>Designed by NQT Premium • Kinh Công</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
