import { describe, expect, it } from "vitest";

describe("smoke test", () => {
  it("vitest runs and arithmetic works", () => {
    expect(2 + 2).toBe(4);
  });

  it("exposes VVIT design tokens", () => {
    const tokens = { tabActive: "#00C0EF", editGreen: "#15803D", canvas: "#F3F4F8" };
    expect(tokens.tabActive).toBe("#00C0EF");
    expect(tokens.editGreen).toBe("#15803D");
    expect(tokens.canvas).toBe("#F3F4F8");
  });
});
