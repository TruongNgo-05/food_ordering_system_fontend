import React from "react";
import { T, STATUS_CFG } from "../../constants/customerTheme";

// Badge trạng thái đơn hàng
export function StatusBadge({ status }) {
  const c = STATUS_CFG[status] || STATUS_CFG.pending;
  return (
    <span className="status-badge" style={{ background: c.bg, color: c.color }}>
      {c.icon} {c.label}
    </span>
  );
}

// Màn hình rỗng (empty state)
export function EmptyState({ icon, title, desc, btnLabel, onBtn }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <p className="empty-state-title" style={{ color: T.text }}>
        {title}
      </p>
      {desc && (
        <p className="empty-state-desc" style={{ color: T.sub }}>
          {desc}
        </p>
      )}
      {btnLabel && (
        <button
          onClick={onBtn}
          className="empty-state-btn"
          style={{ background: T.primary }}
        >
          {btnLabel}
        </button>
      )}
    </div>
  );
}
