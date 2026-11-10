import DiscountInput from "../../common/DiscountInput";
import { formatVND } from "../../../utils/pricing";

export default function StaffDiscountSection({
  subtotal,
  discount,
  type,
  value,
  onTypeChange,
  onValueChange,
  locked,
}) {
  return (
    <section className="staff-discount-section">
      <h4>Giảm trực tiếp tại cửa hàng</h4>
      <p>Mã khuyến mãi chỉ dùng cho đơn online.</p>
      <DiscountInput
        type={type}
        value={value}
        onTypeChange={onTypeChange}
        onValueChange={onValueChange}
        disabled={locked}
        maxAmount={subtotal}
      />
      <div className="receipt-line">
        <span>Tiền món</span>
        <strong>{formatVND(subtotal)}</strong>
      </div>
      <div className="receipt-line">
        <span>Giảm giá</span>
        <strong>−{formatVND(discount)}</strong>
      </div>
      {locked && (
        <small>Đã tạo QR: mức giảm được khóa cho phiên thanh toán này.</small>
      )}
    </section>
  );
}
