import React from "react";
import {
  MessageOutlined,
  CloseOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
/**

 * @param {string} type 
 * @param {string} [label] 
 * @param {function} [onClick] 
 * @param {string} [className] 
 */
const FloatingIcon = ({ type = "zalo", label, onClick, className = "" }) => {
  const baseClass = `floating-icon floating-icon-${type}`;

  if (type === "zalo") {
    return (
      <a
        href="https://zalo.me/0389582843"
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseClass} ${className}`}
        aria-label={label || "Liên hệ Zalo"}
      >
        <span className="floating-icon-ping" />
        <span className="floating-icon-content">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg"
            alt="Zalo"
            className="floating-icon-img"
          />
        </span>
        {label && <span className="floating-icon-label">{label}</span>}
      </a>
    );
  }

  if (type === "chat") {
    return (
      <button
        type="button"
        aria-label={label || "Chat với nhà hàng"}
        className={`${baseClass} ${className}`}
        onClick={onClick}
      >
        <span className="floating-icon-ping" />
        <span className="floating-icon-content">
          <MessageOutlined />
        </span>
        {label && <span className="floating-icon-label">{label}</span>}
      </button>
    );
  }

  return null;
};

export default FloatingIcon;
