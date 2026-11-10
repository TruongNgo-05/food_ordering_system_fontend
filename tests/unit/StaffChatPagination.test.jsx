import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import StaffChatButton from "../../src/components/staff/StaffChatButton";
import chatService from "../../src/services/chatService";

vi.mock("../../src/services/chatService", () => ({
  default: { getConversations: vi.fn() },
}));
vi.mock("../../src/components/modal/staff/StaffChatDetail", () => ({
  default: () => null,
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("fetches ten conversations first, then appends the next page", async () => {
  chatService.getConversations.mockImplementation((page) =>
    Promise.resolve({
      data: {
        content: Array.from({ length: 10 }, (_, i) => ({
          conversationId: page * 10 + i + 1,
          customerName: `Khách ${page * 10 + i + 1}`,
        })),
        last: page === 1,
      },
    }),
  );
  render(<StaffChatButton />);
  expect(chatService.getConversations).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Chat/ }));
  await screen.findByText("Khách 10");
  expect(screen.queryByText("Khách 11")).toBeNull();
  expect(chatService.getConversations).toHaveBeenCalledWith(0, 10);
  fireEvent.click(
    screen.getByRole("button", { name: "Xem thêm 10 khách hàng" }),
  );
  await screen.findByText("Khách 20");
  expect(screen.getByText("Khách 1")).toBeTruthy();
  expect(chatService.getConversations).toHaveBeenCalledWith(1, 10);
  expect(
    screen.queryByRole("button", { name: "Xem thêm 10 khách hàng" }),
  ).toBeNull();
});
