import { StrictMode, useState } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ConfirmOrderModal from "../../src/components/user/ConfirmOrderModal";

vi.mock("antd", () => ({
  Modal: ({ open, children }) =>
    open ? <div role="dialog">{children}</div> : null,
}));
vi.mock("@ant-design/icons", () => ({
  CheckOutlined: () => null,
  ClockCircleOutlined: () => null,
  CloseOutlined: () => null,
  ShoppingOutlined: () => null,
}));
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const tick = async (seconds) => {
  for (let i = 0; i < seconds; i++)
    await act(async () => vi.advanceTimersByTime(1000));
};
describe("one confirmation per modal opening", () => {
  it("does not auto retry after API failure and loading returns to false", async () => {
    const submit = vi.fn();
    const props = { open: true, onCancel: vi.fn(), onConfirm: submit };
    const view = render(
      <StrictMode>
        <ConfirmOrderModal {...props} />
      </StrictMode>,
    );
    await tick(5);
    expect(submit).toHaveBeenCalledTimes(1);
    view.rerender(
      <StrictMode>
        <ConfirmOrderModal {...props} loading />
      </StrictMode>,
    );
    view.rerender(
      <StrictMode>
        <ConfirmOrderModal {...props} loading={false} />
      </StrictMode>,
    );
    await tick(12);
    expect(submit).toHaveBeenCalledTimes(1);
  });
  it("manual double click and the countdown share one submission", async () => {
    const submit = vi.fn();
    render(<ConfirmOrderModal open onConfirm={submit} />);
    fireEvent.click(screen.getByText("Đặt ngay"));
    fireEvent.click(screen.getByRole("button", { name: "Đang đặt..." }));
    await tick(10);
    expect(submit).toHaveBeenCalledTimes(1);
  });
  it("a changed callback at zero cannot repeat the request", async () => {
    const submit = vi.fn(),
      next = vi.fn();
    const view = render(<ConfirmOrderModal open onConfirm={submit} />);
    await tick(5);
    view.rerender(<ConfirmOrderModal open onConfirm={next} />);
    await tick(6);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
  });
  it("can explicitly reopen for a new attempt after a failure", async () => {
    const submit = vi.fn();
    const view = render(<ConfirmOrderModal open onConfirm={submit} />);
    await tick(5);
    view.rerender(<ConfirmOrderModal open={false} onConfirm={submit} />);
    view.rerender(<ConfirmOrderModal open onConfirm={submit} />);
    await tick(4);
    expect(submit).toHaveBeenCalledTimes(1);
    await tick(1);
    expect(submit).toHaveBeenCalledTimes(2);
  });
  it("cancel stops the automatic submission", async () => {
    const submit = vi.fn();
    function Parent() {
      const [open, setOpen] = useState(true);
      return (
        <ConfirmOrderModal
          open={open}
          onCancel={() => setOpen(false)}
          onConfirm={submit}
        />
      );
    }
    render(<Parent />);
    await tick(3);
    fireEvent.click(screen.getByText("Hủy"));
    await tick(5);
    expect(submit).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
