import React, { useEffect, useMemo, useRef, useState } from "react";

import { mediaUrl } from "../../utils/mediaUrl";
export const DEFAULT_BANNERS = [
  {
    id: "welcome",
    title: "JLER Sky Restaurant",
    desc: "Hương vị Việt, không gian ấm cúng giữa lòng Hà Nội.",
    image: "",
  },
];

const Banner = ({
  data = [],
  renderText = (_key, value) => value,
  paused = false,
  onViewMenu,
  eyebrow = "JLER SKY RESTAURANT",
  hoursText = "Mở cửa hàng ngày từ 8:00 sáng – 22:00 đêm",
  renderActions,
  header = null,
  className = "",
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const timerRef = useRef(null);

  const slides = useMemo(() => {
    const available = (Array.isArray(data) ? data : [])
      .filter((s) => s.active !== false)
      .map((s) => ({
        ...s,
        image: mediaUrl(s.image || s.bg) || "",
        desc: s.desc || s.sub,
        eye: s.eye || eyebrow,
      }));
    return available.length
      ? available
      : DEFAULT_BANNERS.map((slide) => ({ ...slide, eye: eyebrow }));
  }, [data, eyebrow]);

  useEffect(() => {
    setActiveIdx(0);
  }, [slides]);

  const goSlide = (idx) => {
    setFading(true);
    setTimeout(() => {
      setActiveIdx(idx);
      setFading(false);
    }, 300);
  };

  useEffect(() => {
    if (!slides.length || paused) return;

    timerRef.current = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timerRef.current);
  }, [slides.length, paused]);

  const activeSlide = slides[activeIdx] || slides[0];

  if (!activeSlide) return null;

  return (
    <section className={`customer-hero ${className}`.trim()}>
      {header ? <div className="customer-hero-header">{header}</div> : null}

      {slides.map((s, idx) => (
        <div
          key={s.id}
          className={`customer-hero-slide ${
            idx === activeIdx ? "customer-hero-slide--active" : ""
          } ${fading && idx === activeIdx ? "customer-hero-slide--fading" : ""}`}
          style={{
            backgroundImage: s.image
              ? `url(${JSON.stringify(s.image)})`
              : "none",
            backgroundColor: "#15130f",
          }}
        />
      ))}

      <div className="customer-hero-overlay" />

      <div className="customer-hero-content">
        <p className="customer-hero-sub">
          {renderText(
            `banner.${activeSlide.id}.eye`,
            activeSlide.eye || eyebrow,
          )}
        </p>
        <h1
          className="customer-hero-title"
          style={{
            fontSize: "clamp(48px, 6vw, 78px)",
            fontWeight: 400,
            color: "#ffffff",
            letterSpacing: "0.06em",
            lineHeight: 1.05,
            fontFamily: '"Cormorant Garamond", serif',
          }}
        >
          {renderText(`banner.${activeSlide.id}.title`, activeSlide.title)}
        </h1>
        <div className="customer-hero-divider" />
        <p className="customer-hero-tagline">
          {renderText(`banner.${activeSlide.id}.desc`, activeSlide.desc || "")}
        </p>
        <p className="customer-hero-hours">
          {renderText("hero.hours", hoursText)}
        </p>
        <div className="customer-hero-btns">
          {renderActions ? (
            renderActions(activeSlide)
          ) : (
            <button
              type="button"
              className="customer-banner-btn-primary"
              onClick={onViewMenu}
            >
              Xem Thực Đơn
            </button>
          )}
        </div>
      </div>

      <div className="customer-hero-dots">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className={`customer-hero-dot ${
              idx === activeIdx ? "customer-hero-dot--active" : ""
            }`}
            onClick={() => goSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>

      <div className="customer-hero-scroll">
        <span>{renderText("hero.scroll", "Cuộn")}</span>
        <div className="customer-scroll-line" />
      </div>
    </section>
  );
};

export default Banner;
