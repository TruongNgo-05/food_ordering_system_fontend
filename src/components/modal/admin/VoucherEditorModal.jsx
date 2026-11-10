import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
} from "antd";
import { DISCOUNT_OPTIONS } from "../../../utils/pricing";

export default function VoucherEditorModal({
  open,
  onCancel,
  onOk,
  form,
  editing = false,
  onGenerateCode,
  generating,
}) {
  const discountType = Form.useWatch("discountType", form) || "AMOUNT";
  return (
    <Modal
      title={editing ? "Sửa voucher online" : "Thêm voucher online"}
      open={open}
      onCancel={onCancel}
      onOk={onOk}
      width={600}
      okText={editing ? "Cập nhật" : "Tạo voucher"}
      cancelText="Hủy"
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          discountType: "AMOUNT",
          usageLimit: 0,
          minOrderValue: 0,
        }}
      >
        <Row gutter={12} align="bottom">
          <Col flex="auto">
            <Form.Item
              name="voucherCode"
              label="Mã voucher"
              rules={[
                { required: true, whitespace: true, message: "Nhập mã voucher" },
                { min: 3, max: 50, message: "Mã có từ 3 đến 50 ký tự" },
              ]}
            >
              <Input maxLength={50} placeholder="VD: SALE20" />
            </Form.Item>
          </Col>
          {!editing && (
            <Col>
              <Form.Item label=" ">
                <Button loading={generating} onClick={onGenerateCode}>
                  Tạo mã ngẫu nhiên
                </Button>
              </Form.Item>
            </Col>
          )}
        </Row>
        <Form.Item name="description" label="Mô tả">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="discountType" label="Hình thức giảm">
              <Select options={DISCOUNT_OPTIONS} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="discount"
              label="Giảm giá"
              dependencies={["discountType"]}
              rules={[
                { required: true, message: "Nhập giá trị giảm" },
                {
                  validator: (_, value) =>
                    Number(value) > 0 &&
                    (discountType !== "PERCENT" || Number(value) <= 100)
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(
                            "Giảm giá phải lớn hơn 0; phần trăm tối đa 100%",
                          ),
                        ),
                },
              ]}
            >
              <InputNumber
                min={0.01}
                max={discountType === "PERCENT" ? 100 : undefined}
                precision={2}
                addonAfter={discountType === "PERCENT" ? "%" : "000đ"}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="minOrderValue"
              label="Đơn tối thiểu"
              rules={[{ required: true, message: "Nhập đơn tối thiểu" }]}
            >
              <InputNumber
                min={0}
                addonAfter="000đ"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="usageLimit"
              label="Giới hạn lượt dùng"
              extra="0 = không giới hạn"
            >
              <InputNumber min={0} precision={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="startDate"
              label="Ngày bắt đầu"
              rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}
            >
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="endDate"
              label="Ngày kết thúc"
              dependencies={["startDate"]}
              rules={[
                { required: true, message: "Chọn ngày kết thúc" },
                ({ getFieldValue }) => ({
                  validator: (_, value) =>
                    !value ||
                    !getFieldValue("startDate") ||
                    !value.isBefore(getFieldValue("startDate"), "day")
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(
                            "Ngày kết thúc không được trước ngày bắt đầu",
                          ),
                        ),
                }),
              ]}
            >
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
