import { useState } from "react";
import { CheckCircleOutlined, TagsOutlined } from "@ant-design/icons";
import { T, fmt } from "../../../constants/customerTheme";

export default function VoucherSection({
  voucherInput,
  voucherError,
  voucherResult,
  onVoucherInputChange,
  onApplyVoucher,
  onRemoveVoucher,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      style={
        isExpanded || voucherResult
          ? {
              background: T.card,
              borderRadius: 18,
              border: `1px solid ${T.border}`,
              padding: "18px 22px",
            }
          : undefined
      }
    >
      {isExpanded ? (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <p
              style={{
                margin: 0,
                fontWeight: 800,
                color: T.text,
                fontSize: 15,
              }}
            >
              <TagsOutlined style={{ marginRight: 8 }} />
              Mã giảm giá
            </p>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              style={{
                padding: 0,
                border: "none",
                background: "transparent",
                color: T.sub,
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              Ẩn
            </button>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <input
              className="cart-voucher-input"
              value={voucherInput}
              onChange={(e) => onVoucherInputChange(e.target.value.toUpperCase())}
              placeholder="Nhập mã voucher..."
              style={{
                flex: 1,
                padding: "11px 14px",
                borderRadius: 11,
                border: `1.5px solid ${
                  voucherError ? T.red : voucherResult ? T.green : T.border
                }`,
                fontSize: 14,
                outline: "none",
              }}
            />
            <button
              className="cart-voucher-apply"
              onClick={() => onApplyVoucher(voucherInput)}
              style={{
                padding: "11px 22px",
                background: T.primary,
                color: "#0a0a0a",
                border: "none",
                borderRadius: 11,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Áp dụng
            </button>
          </div>

          {voucherError && (
            <p style={{ margin: "0 0 8px", fontSize: 13, color: T.red }}>
              {voucherError}
            </p>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          style={{
            padding: 0,
            border: "none",
            background: "transparent",
            color: T.primary,
            fontSize: 14,
            fontWeight: 700,
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          Có mã ưu đãi ?
        </button>
      )}

      {voucherResult && (
        <div
          style={{
            background: T.greenBg,
            color: T.green,
            borderRadius: 10,
            padding: "8px 10px",
            fontSize: 13,
            fontWeight: 700,
            marginBottom: 10,
            display: "flex",
            justifyContent: "space-between",
            marginTop: 10,
          }}
        >
          <span>
            <CheckCircleOutlined style={{ marginRight: 6 }} />
            {voucherResult.description || "Áp dụng thành công"} — tiết kiệm{" "}
            {fmt(voucherResult.discount)}
          </span>
          <button
            onClick={onRemoveVoucher}
            style={{
              border: "none",
              background: "transparent",
              color: T.green,
              cursor: "pointer",
              fontWeight: 800,
            }}
          >
            Xóa
          </button>
        </div>
      )}
    </div>
  );
}
