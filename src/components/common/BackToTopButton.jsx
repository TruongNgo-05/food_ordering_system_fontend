import React, { useEffect, useState } from "react";
import { ArrowUpOutlined } from "@ant-design/icons";

export default function BackToTopButton({
  threshold = 280,
  inline = false,
  label = "Về đầu trang",
  className = "",
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);
  if (!inline && !visible) return null;
  return (
    <button
      type="button"
      className={`customer-back-to-top-btn ${inline ? "is-inline" : ""} ${className}`}
      aria-label={label}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        })
      }
    >
      <ArrowUpOutlined />
      <span className="contact-tooltip">{label}</span>
    </button>
  );
}
