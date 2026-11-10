import { StrictMode } from "react";
import { render, waitFor, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import OAuthSuccess from "../../src/components/modal/auth/OAuthSuccess";

const state = vi.hoisted(() => ({
  loginGoogle: vi.fn(),
  navigate: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  query: "",
}));
vi.mock("react-router-dom", () => ({
  useNavigate: () => state.navigate,
  useSearchParams: () => [new URLSearchParams(state.query)],
}));
vi.mock("../../src/context/authContext", () => ({
  useAuth: () => ({ loginGoogle: state.loginGoogle }),
}));
vi.mock("react-toastify", () => ({
  toast: { success: state.success, error: state.error },
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("completes once in StrictMode and routes admin correctly", async () => {
  state.query = "accessToken=test&new=false";
  state.loginGoogle.mockResolvedValue({ role: "ADMIN" });
  render(
    <StrictMode>
      <OAuthSuccess />
    </StrictMode>,
  );
  await waitFor(() =>
    expect(state.navigate).toHaveBeenCalledWith("/admin", { replace: true }),
  );
  expect(state.loginGoogle).toHaveBeenCalledTimes(1);
  expect(state.success).toHaveBeenCalledTimes(1);
});
it("returns to login when callback has no token", async () => {
  state.query = "";
  render(<OAuthSuccess />);
  expect(state.loginGoogle).not.toHaveBeenCalled();
  expect(state.navigate).toHaveBeenCalledWith("/login", { replace: true });
});
it("reports failed account loading without a success message", async () => {
  state.query = "accessToken=bad";
  state.loginGoogle.mockRejectedValue(new Error("failed"));
  render(<OAuthSuccess />);
  await waitFor(() =>
    expect(state.navigate).toHaveBeenCalledWith("/login", { replace: true }),
  );
  expect(state.success).not.toHaveBeenCalled();
  expect(state.error).toHaveBeenCalled();
});
