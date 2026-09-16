import React, { useEffect, useState } from "react";
import { ArrowUpOutlined } from "@ant-design/icons";
import "../../assets/styles/pages/CustomerHome.css";

const BackToTopButton = ({
  threshold = 280,
  label = "Về đầu trang",
  className = "",
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  if (!visible) return null;

  return (
    <button
      type="button"
      className={`customer-back-to-top-btn ${className}`.trim()}
      aria-label={label}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span className="customer-back-to-top-icon">
        <ArrowUpOutlined />
      </span>
      <span className="customer-back-to-top-text">{label}</span>
    </button>
  );
};

export default BackToTopButton;
