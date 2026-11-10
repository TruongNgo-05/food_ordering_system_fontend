import { describe, expect, it } from "vitest";
import { escapeHtml } from "../../src/utils/escapeHtml";

describe("QR print text and attributes", () => {
  it("keeps a table name from introducing HTML", () =>
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe(
      "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;",
    ));
  it("escapes attribute quotes and ampersands", () =>
    expect(escapeHtml(`T"01'&`)).toBe("T&quot;01&#39;&amp;"));
  it("keeps normal table numbers unchanged", () =>
    expect(escapeHtml("T01")).toBe("T01"));
});
