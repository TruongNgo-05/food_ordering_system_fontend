import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import BookingModal from "../../src/components/user/booking/BookingModal";
import VietnamAddressFields from "../../src/components/customer/VietnamAddressFields";
import GalleryUpload from "../../src/components/modal/admin/GalleryUpload";
const state = vi.hoisted(() => ({ watch: vi.fn(() => undefined) }));
vi.mock("../../src/components/user/booking/BookingTableModal", () => ({
  default: () => null,
}));
vi.mock("antd", () => ({
  Modal: ({ open, children }) =>
    open ? <div role="dialog">{children}</div> : null,
  Button: ({ onClick, children }) => (
    <button onClick={onClick}>{children}</button>
  ),
  Spin: ({ children }) => children,
  Radio: {
    Group: ({ value, onChange, options }) => (
      <select aria-label="Loại địa chỉ" value={value} onChange={onChange}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    ),
  },
  Select: ({ value, options, onChange, disabled, "aria-label": label }) => (
    <select
      aria-label={label}
      value={value || ""}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      <option value="">Chọn</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  ),
  Form: { useWatch: state.watch },
  Input: { Search: () => null },
  Image: () => null,
  Upload: ({ children }) => children,
  message: { error: vi.fn(), success: vi.fn() },
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});
const mockAddressFetch = () =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url) => ({
      ok: true,
      json: async () => {
        if (url.endsWith("/p/")) return [{ code: 1, name: "Thành phố Hà Nội" }];
        if (url.includes("v1/p/1"))
          return { districts: [{ code: 10, name: "Quận Cầu Giấy" }] };
        if (url.includes("v1/d/10"))
          return { wards: [{ code: 2, name: "Phường Dịch Vọng" }] };
        return { wards: [{ code: 2, name: "Phường Cầu Giấy" }] };
      },
    })),
  );
it("resets booking fields on reopen and keeps captcha stable while typing", () => {
  const view = render(<BookingModal open onClose={vi.fn()} />);
  const captcha = document.querySelector(".bm__captcha-box").textContent;
  expect(captcha).toHaveLength(5);
  fireEvent.change(screen.getByPlaceholderText("Nguyễn Văn A"), {
    target: { value: "Khách thử" },
  });
  expect(document.querySelector(".bm__captcha-box").textContent).toBe(captcha);
  view.rerender(<BookingModal open={false} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  view.rerender(<BookingModal open />);
  expect(screen.getByPlaceholderText("Nguyễn Văn A").value).toBe("");
});
it("preserves current address details and resolves saved province and ward", async () => {
  mockAddressFetch();
  const value = "12 ABC, Phường Cầu Giấy, Thành phố Hà Nội";
  render(<VietnamAddressFields value={value} onChange={vi.fn()} />);
  expect(screen.getByLabelText("Địa chỉ chi tiết").value).toBe("12 ABC");
  await waitFor(() =>
    expect(screen.getByLabelText("Phường / Xã").value).toBe("2"),
  );
  expect(screen.queryByLabelText("Quận / Huyện")).toBeNull();
});
it("preserves legacy address details and resolves its district", async () => {
  mockAddressFetch();
  const value = "12 ABC, Phường Dịch Vọng, Quận Cầu Giấy, Thành phố Hà Nội";
  render(<VietnamAddressFields value={value} onChange={vi.fn()} />);
  expect(screen.getByLabelText("Địa chỉ chi tiết").value).toBe("12 ABC");
  await waitFor(() =>
    expect(screen.getByLabelText("Quận / Huyện").value).toBe("10"),
  );
  await waitFor(() =>
    expect(screen.getByLabelText("Phường / Xã").value).toBe("2"),
  );
});
it("does not rerender endlessly when gallery has no selected files", async () => {
  render(<GalleryUpload form={{ setFieldValue: vi.fn() }} />);
  await act(async () => {});
  expect(state.watch.mock.calls.length).toBeLessThanOrEqual(4);
});
