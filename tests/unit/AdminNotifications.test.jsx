import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import AdminNotifications from "../../src/pages/admin/AdminNotifications";
import {
  getDisplaySettings,
  saveDisplaySettings,
  deleteNotification,
} from "../../src/services/displaySettings";

vi.mock("../../src/services/displaySettings", () => ({
  getDisplaySettings: vi.fn(),
  saveDisplaySettings: vi.fn(),
  deleteNotification: vi.fn(),
}));
vi.mock("../../src/components/user/UserHeader", () => ({
  default: ({ title }) => <h1>{title}</h1>,
}));
vi.mock("../../src/components/common/ImageSourceInput", () => ({
  default: ({ value, onChange }) => (
    <input
      aria-label="Ảnh thử"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
}));
beforeAll(() => {
  const computedStyle = window.getComputedStyle;
  window.getComputedStyle = (element) => computedStyle(element);
  window.matchMedia = () => ({
    matches: false,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  });
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("loads, previews, and saves notification independently of voucher", async () => {
  getDisplaySettings.mockResolvedValue({});
  saveDisplaySettings.mockImplementation(async (key, data) => ({
    ...data,
    revision: "new",
  }));
  render(<AdminNotifications />);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Lưu thông báo" }).disabled).toBe(
      false,
    ),
  );
  fireEvent.change(screen.getByLabelText("Tiêu đề"), {
    target: { value: "Tin mới" },
  });
  fireEvent.change(screen.getByLabelText("Ảnh thử"), {
    target: { value: "https://example.com/notice.png" },
  });
  fireEvent.change(screen.getByLabelText("Nội dung"), {
    target: { value: "Nội dung thông báo" },
  });
  fireEvent.click(screen.getByRole("switch"));
  fireEvent.click(screen.getByRole("button", { name: "Xem trước" }));
  await screen.findByRole("dialog");
  expect(screen.getByRole("dialog").textContent).toContain(
    "Nội dung thông báo",
  );
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  fireEvent.click(screen.getByRole("button", { name: "Lưu thông báo" }));
  await waitFor(() =>
    expect(saveDisplaySettings).toHaveBeenCalledWith("notification", {
      title: "Tin mới",
      image: "https://example.com/notice.png",
      content: "Nội dung thông báo",
      enabled: true,
    }),
  );
  expect(getDisplaySettings).toHaveBeenCalledWith("notification", true);
});
it("deletes saved notification and resets the editor", async () => {
  getDisplaySettings.mockResolvedValue({
    title: "Tin cũ",
    image: "https://example.com/a.png",
    content: "Cũ",
    enabled: true,
    revision: "old",
  });
  deleteNotification.mockResolvedValue({});
  render(<AdminNotifications />);
  await waitFor(() =>
    expect(screen.getByLabelText("Tiêu đề").value).toBe("Tin cũ"),
  );
  fireEvent.click(screen.getByRole("button", { name: "Xóa thông báo" }));
  fireEvent.click(
    await screen.findByRole("button", { name: "Xóa", exact: true }),
  );
  await waitFor(() => expect(screen.getByLabelText("Nội dung").value).toBe(""));
  expect(deleteNotification).toHaveBeenCalledTimes(1);
});
