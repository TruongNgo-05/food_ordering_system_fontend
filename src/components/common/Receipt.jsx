import { useEffect, useRef, useState } from "react";
import { getDisplaySettings } from "../../services/displaySettings";
import { normalizeReceipt, receiptDefaults } from "../../utils/receipt";
import { printReceipt } from "../../utils/printReceipt";

export default function Receipt({ record = {}, settings, printable = true }) {
  const [saved, setSaved] = useState(receiptDefaults);
  const paper = useRef(null);
  useEffect(() => {
    let active = true;
    getDisplaySettings("receipt")
      .then((data) => {
        if (active) setSaved({ ...receiptDefaults, ...data });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const config = { ...saved, ...settings };
  const { items, subtotal, discount, total, paymentLabel } =
    normalizeReceipt(record);
  const money = (v) => Number(v || 0).toLocaleString("vi-VN") + " ₫";
  return (
    <div className="receipt-shell">
      <div ref={paper} className="receipt-paper">
        <div className="receipt-head">
          <h3>{config.title}</h3>
          <div className="receipt-muted">{config.hotline}</div>
          <strong>{config.heading}</strong>
          <div className="receipt-muted">
            Mã Đơn: {record.orderCode || record.billNo || "—"}
          </div>
        </div>
        <div className="receipt-rule" />
        <div className="receipt-line">
          <span>
            {record.tableNumber || record.tableName
              ? `Bàn: ${record.tableNumber || record.tableName}`
              : record.customerName || "Khách hàng"}
          </span>
          <span>{paymentLabel}</span>
        </div>
        {record.createdAt && (
          <div className="receipt-muted">
            {new Date(record.createdAt).toLocaleString("vi-VN")}
          </div>
        )}
        {record.customerPhone && <div>{record.customerPhone}</div>}
        {record.address && <div>{record.address}</div>}
        <div className="receipt-rule" />
        {items.map((i, index) => (
          <div key={index} className="receipt-line">
            <span>
              {i.foodName || i.name || i.food?.name} x{i.quantity}
            </span>
            <b>{money(Number(i.price || 0) * Number(i.quantity || 0))}</b>
          </div>
        ))}
        <div className="receipt-rule" />
        {discount > 0 && (
          <>
            <div className="receipt-line">
              <span>Tiền món</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="receipt-line">
              <span>
                Giảm giá
                {record.discountType === "PERCENT"
                  ? ` (${record.discountValue}%)`
                  : ""}
              </span>
              <span>−{money(discount)}</span>
            </div>
          </>
        )}
        <div className="receipt-line receipt-total">
          <span>TỔNG TIỀN:</span>
          <span>{money(total)}</span>
        </div>
        <div className="receipt-footer receipt-muted">{config.footer}</div>
      </div>
      {printable && (
        <button
          className="receipt-print-button"
          onClick={() => printReceipt(paper.current)}
        >
          ▤ In hóa đơn
        </button>
      )}
    </div>
  );
}
