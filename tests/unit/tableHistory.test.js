import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addTableOrderCode,
  getTableOrderCodes,
} from "../../src/data/detailOrderTable";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});
describe("optional table order history", () => {
  it("storage quota cannot make a successful order fail", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => addTableOrderCode("T01", "ORD1")).not.toThrow();
  });
  it("recovers from malformed per-table cache", () => {
    localStorage.setItem("detail-order-table-v2", JSON.stringify({ T01: 123 }));
    expect(getTableOrderCodes("T01")).toEqual([]);
    addTableOrderCode("T01", "ORD1");
    expect(getTableOrderCodes("T01")).toEqual(["ORD1"]);
  });
  it("keeps only valid entries and avoids duplicate order codes", () => {
    localStorage.setItem(
      "detail-order-table-v2",
      JSON.stringify({ T01: [null, "ORD1", {}, { orderCode: "ORD2" }] }),
    );
    addTableOrderCode("T01", "ORD1");
    expect(getTableOrderCodes("T01")).toEqual(["ORD1", "ORD2"]);
  });
});
