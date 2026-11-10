import { describe, expect, it } from "vitest";
import { backendBaseUrl } from "../../src/utils/backendUrl";

describe("OAuth backend URL", () => {
  it.each([
    ["https://api.example.com/", "", "https://api.example.com"],
    [" https://api.example.com/// ", "", "https://api.example.com"],
    ["", "https://api.example.com/api/", "https://api.example.com"],
    [undefined, undefined, "http://localhost:8080"],
    ["http://localhost:8080", "", "http://localhost:8080"],
  ])("normalizes %s and %s", (image, api, expected) => {
    expect(backendBaseUrl(image, api) + "/oauth2/authorization/google").toBe(
      expected + "/oauth2/authorization/google",
    );
  });
});
