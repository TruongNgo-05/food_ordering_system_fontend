import { InputNumber, Select } from "antd";
import { DISCOUNT_OPTIONS } from "../../utils/pricing";

/** Shared controls; voucher forms and staff checkout keep their own validation and units. */
export default function DiscountInput({
  type,
  value,
  onTypeChange,
  onValueChange,
  disabled = false,
  maxAmount,
}) {
  return (
    <div className="discount-input">
      <Select
        aria-label="Hình thức giảm giá"
        value={type}
        onChange={onTypeChange}
        options={DISCOUNT_OPTIONS}
        disabled={disabled}
        styles={{ popup: { root: { zIndex: 1200 } } }}
      />
      <InputNumber
        aria-label="Giá trị giảm giá"
        value={value}
        onChange={onValueChange}
        min={0}
        max={type === "PERCENT" ? 100 : maxAmount}
        precision={type === "PERCENT" ? 2 : 0}
        addonAfter={type === "PERCENT" ? "%" : "đ"}
        disabled={disabled}
      />
    </div>
  );
}
