import { editBlogField, trustedBlogMessage } from "../../utils/blogDocument";
import blogService from "../../services/blogService";
import EditableBlogText from "../../components/common/EditableBlogText";
import { useState, useEffect, useRef } from "react";
import BookingModal from "../../components/user/booking/BookingModal";
import Banner from "../../components/customer/Banner";
import BrandLogo from "../../components/common/BrandLogo";
import UserHeader from "../../components/user/UserHeader";
import Footer from "../../layouts/Footer";
import { useNavigate } from "react-router-dom";
import { getFoods } from "../../services/userService";
import { getMenuBanners } from "../../services/menuService";

const Blog = () => {
  const embedded =
    window.parent !== window &&
    new URLSearchParams(window.location.search).get("adminPreview") === "1";
  const [content, setContent] = useState({ version: -1, fields: {} });
  const [editing, setEditing] = useState(false);
  const contentRef = useRef(content);
  useEffect(() => {
    contentRef.current = content;
  }, [content]);
  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const { data } = await blogService.get();
        if (live) setContent(data);
      } catch (e) {
        console.error("Không tải được nội dung blog", e);
      }
    };
    const receive = (event) => {
      if (
        !embedded ||
        !trustedBlogMessage(event, window.parent, window.location.origin)
      )
        return;
      if (event.data?.type === "BLOG_REQUEST_PREVIEW")
        window.parent.postMessage(
          { type: "BLOG_PREVIEW", document: contentRef.current },
          window.location.origin,
        );
      if (event.data?.type === "BLOG_DOCUMENT") {
        contentRef.current = event.data.document;
        setContent(event.data.document);
        setEditing(event.data.editing === true);
      }
    };
    const refresh = (event) => {
      if (
        !embedded &&
        (!event || event.type === "focus" || event.key === "blog-published")
      )
        void load();
    };
    if (embedded) {
      window.addEventListener("message", receive);
      window.parent.postMessage({ type: "BLOG_READY" }, window.location.origin);
    } else {
      void load();
      window.addEventListener("storage", refresh);
      window.addEventListener("focus", refresh);
    }
    return () => {
      live = false;
      window.removeEventListener("message", receive);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [embedded]);
  const text = (key, fallback) => (
    <EditableBlogText
      key={key}
      value={content.fields?.[key] ?? fallback}
      editing={editing}
      onChange={(value) => {
        const next = editBlogField(contentRef.current, key, value);
        contentRef.current = next;
        setContent(next);
        window.parent.postMessage(
          { type: "BLOG_EDIT", field: key, value },
          window.location.origin,
        );
      }}
    />
  );
  const address =
    content.fields?.["location.address"] || "Phố Cổ Hà Nội, Việt Nam";
  const suppliedMaps = (content.fields?.["location.mapsUrl"] || "").trim();
  const mapsHref = /^https?:\/\//i.test(suppliedMaps)
    ? suppliedMaps
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const mapFrame = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  /* ── nav ── */
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  /* ── hero slider ── */
  const [slides, setSlides] = useState([]);
  const [foods, setFoods] = useState([]);

  /* ── modals ── */
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    setMapLoaded(false);
  }, [mapFrame]);

  /* scroll */
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const sections = ["blog_about-us", "blog_food", "blog_location"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];

        if (current) setActiveSection(current.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = ["blog_about-us", "blog_food", "blog_location"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("blog-in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const loadBanners = async () => {
      try {
        setSlides(await getMenuBanners());
      } catch (error) {
        console.error("Load banner failed:", error);
      }
    };

    loadBanners();
  }, []);

  useEffect(() => {
    const loadFoods = async () => {
      try {
        const res = await getFoods({
          page: 0,
          size: 50,
        });

        setFoods(res.data?.data?.content || []);
      } catch (error) {
        console.error("Load foods failed:", error);
      }
    };

    loadFoods();
  }, []);

  return (
    <div
      className={`blog-page ${editing ? "blog-editing" : ""}`}
      onClickCapture={(event) => {
        if (
          embedded &&
          !event.target.closest(
            '[contenteditable], .customer-hero-dot, .header-burger, .header-menu-backdrop, a[href^="#"]',
          )
        ) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {/* ══ NAVBAR ══ */}
      <header
        id="blog_navbar"
        className={`header header--customer ${scrolled ? "header--scrolled" : ""} ${menuOpen ? "header--menu-open" : ""}`}
      >
        <div className="header-brand">
          <BrandLogo
            as="button"
            className="header-logo-text"
            fields={content.fields || {}}
            renderText={text}
            onClick={() => navigate("/nhahangnqt")}
            ariaLabel="Về trang Blog"
          />
        </div>

        {menuOpen && (
          <button
            type="button"
            className="header-menu-backdrop"
            aria-label="Đóng menu điều hướng"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <ul
          id="blog-navigation"
          aria-label="Điều hướng chính"
          className={`header-nav ${menuOpen ? "header-nav--open" : ""}`}
        >
          <li>
            <a
              className={`header-nav-link ${activeSection === "blog_about-us" ? "header-nav-link--active" : ""}`}
              href="#blog_about-us"
              onClick={() => {
                setActiveSection("blog_about-us");
                setMenuOpen(false);
              }}
            >
              {text("nav.about", "Về Chúng Tôi")}
            </a>
          </li>
          <li>
            <a
              className={`header-nav-link ${activeSection === "blog_food" ? "header-nav-link--active" : ""}`}
              href="#blog_food"
              onClick={() => {
                setActiveSection("blog_food");
                setMenuOpen(false);
              }}
            >
              {text("nav.menu", "Thực Đơn")}
            </a>
          </li>
          <li>
            <a
              className={`header-nav-link ${activeSection === "blog_location" ? "header-nav-link--active" : ""}`}
              href="#blog_location"
              onClick={() => {
                setActiveSection("blog_location");
                setMenuOpen(false);
              }}
            >
              {text("nav.location", "Địa Điểm")}
            </a>
          </li>

        </ul>

        <button
          type="button"
          className="blog-header-booking customer-banner-btn-primary"
          onClick={() => {
            setShowBookingModal(true);
            setMenuOpen(false);
          }}
        >
          {text("book.short", "Đặt Bàn")}
        </button>
        <button
          className={`header-burger ${menuOpen ? "header-burger--open" : ""}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
          aria-expanded={menuOpen}
          aria-controls="blog-navigation"
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <Banner
        data={slides}
        renderText={text}
        paused={editing}
        className="blog_hero"
        hoursText="Mở cửa hàng ngày từ 8:00 sáng – 22:00 đêm"
        renderActions={() => (
          <>
            <button
              type="button"
              className="customer-banner-btn-primary"
              onClick={() => setShowBookingModal(true)}
            >
              {text("book.cta", "Đặt Bàn Ngay")}
            </button>
            <a
              href={mapsHref}
              target="_blank"
              rel="noreferrer"
              className="customer-banner-btn-outline"
            >
              {text("hero.maps", "Đánh Giá & Bản Đồ Google")}
            </a>
          </>
        )}
      />

      {/* ══ ABOUT ══ */}
      <section id="blog_about-us">
        <div className="blog_about-text-col">
          <p className="blog_about-label">
            {text("about.label", "Chào Mừng Đến Với")}
          </p>
          <h2 className="blog_about-title">
            {text("about.title", "JLER Sky Restaurant\nHà Nội")}
          </h2>
          <p className="blog_about-text">
            {text(
              "about.description",
              "Tận hưởng vẻ đẹp trọn vẹn khung cảnh Hà Nội từ tầng cao — nơi giao thoa giữa hương vị Việt Nam thuần túy và không gian sân thượng hiện đại. Điểm dừng lý tưởng cho những buổi chiều tà đẫm màu hoàng hôn.",
            )}
          </p>
          <div className="blog_about-tags">
            <span className="blog_about-tag">
              {text("about.tag1", "#Top_1_food_Hanoi")}
            </span>
            <span className="blog_about-tag">
              {text("about.tag2", "#The_Best_Sky_Hanoi")}
            </span>
            <span className="blog_about-tag">
              {text("about.tag3", "#Best_Bar_in_Hanoi_Stunning_View")}
            </span>
          </div>
          <div className="blog_about-actions">
            <button
              className="customer-banner-btn-primary"
              onClick={() => setShowBookingModal(true)}
            >
              {text("book.cta", "Đặt Bàn Ngay")}
            </button>

            <button
              className="customer-banner-btn-outline"
              onClick={() => window.open("/", "_blank")}
            >
              {text("home.link", "Trang chủ nhà hàng")}
            </button>
          </div>
        </div>

        <div className="blog_about-img-wrap">
          <img
            className="blog_about-img-main"
            src="https://solarrooftopbar.com/UploadFile/Gallery/Moment- Gallery/Solar-Sky-Bar-hanoi-36.jpg"
            alt=""
          />
          <img
            className="blog_about-img-accent"
            src="https://solarrooftopbar.com/UploadFile/Gallery/Drink-Gallery/Solar-Sky-Bar-hanoi-14.jpg"
            alt=""
          />
          <div className="blog_about-stat">
            <span className="blog_about-stat-num">
              {text("about.stat", "PM28.05")}
            </span>
            <span className="blog_about-stat-lbl">
              {text("about.statLabel", "Đại học Kinh doanh & Công nghệ")}
            </span>
          </div>
        </div>
      </section>

      {/* ══ FOOD ══ */}
      <section id="blog_food" className="blog_food-section">
        <UserHeader
          title={text("food.title", "Thực Đơn Việt Nam")}
          description={text(
            "food.description",
            "Thưởng thức ẩm thực Việt Nam chính thống — hương vị địa phương kết hợp tầm nhìn ngoạn mục thành phố.",
          )}
          extra={
            <div>
              <div className="section-header-rule" />
              <p className="blog_food-hours">
                {text(
                  "food.hours",
                  "Phục vụ từ 08:00 – 22:00 · Gọi món cuối 21:30",
                )}
              </p>
            </div>
          }
        />
        <div className="blog_food-slider">
          <div className="blog_food-track">
            {[...foods, ...foods].map((food, index) => (
              <div className="blog_food-card" key={`${food.id}-${index}`} data-carousel-copy={index >= foods.length ? "true" : undefined} aria-hidden={index >= foods.length ? true : undefined}>
                <img src={food.image} alt={food.name} loading="lazy" />

                <div className="blog_food-overlay">
                  <span>{food.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="blog_full-menu-action">
          <a
            href="https://drive.google.com/file/d/1qpwItu_BH9yMxfeptIN0U2LPbvqX7Vqh/view?usp=sharing"
            target="_blank"
            rel="noreferrer"
            className="customer-banner-btn-outline"
          >
            {text("food.fullMenu", "Xem Thực Đơn Đầy Đủ")}
          </a>
        </div>
      </section>

      {/* ══ LOCATION ══ */}
      <section id="blog_location" className="blog_location-section">
        <div className="blog_location-info">
          <UserHeader
            title={text("location.title", "Tìm Chúng Tôi")}
            extra={
              <div
                className="section-header-rule"
                style={{ margin: "0 0 32px" }}
              />
            }
          />
          <div className="blog_loc-rows">
            <div className="blog_loc-row">
              <span>📍</span>
              <div>
                <strong>{text("location.addressLabel", "Địa chỉ")}</strong>
                <p>{text("location.address", "Phố Cổ Hà Nội, Việt Nam")}</p>
              </div>
            </div>
            <div className="blog_loc-row">
              <span>🕐</span>
              <div>
                <strong>{text("location.hoursLabel", "Giờ mở cửa")}</strong>
                <p>{text("location.hours", "Hàng ngày: 08:00 – 22:00")}</p>
                <p>{text("location.foodHours", "Phục vụ ăn: 08:00 – 21:30")}</p>
              </div>
            </div>
            <div className="blog_loc-row">
              <span>📞</span>
              <div>
                <strong>{text("location.contactLabel", "Liên hệ")}</strong>
                <p>
                  <a href="tel:+84389582843">
                    {text("location.phone", "+84 389 582 843")}
                  </a>
                </p>
              </div>
            </div>
          </div>
          <a
            href={mapsHref}
            target="_blank"
            rel="noreferrer"
            className="customer-banner-btn-primary"
          >
            {text("location.maps", "Google Maps & Đánh Giá")}
          </a>
        </div>
        <div className="blog_location-map">
          {!mapLoaded && (
            <div className="blog-map-loading" role="status" aria-live="polite">
              <span className="blog-map-loading-spinner" aria-hidden="true" />
              <span>Đang tải bản đồ...</span>
            </div>
          )}
          <iframe
            key={mapFrame}
            title="JLER Map"
            src={mapFrame}
            width="100%"
            height="450"
            style={{ border: 0 }}
            onLoad={() => setMapLoaded(true)}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <Footer renderText={text} />

      {/* ══ FLOAT BUTTONS ══ */}

      {/* ══ MODALS ══ */}
      <BookingModal
        open={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />
    </div>
  );
};

export default Blog;
