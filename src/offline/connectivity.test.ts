import { describe, it, expect } from "vitest";
import { isServerDown } from "./connectivity";  
import { ApiError } from "../api";   

describe("isServerDown", () => {
  it("error de red (TypeError) es caído", () => {
    expect(isServerDown(new TypeError("Failed to fetch"))).toBe(true);
  });
  it.each([502, 503, 504])("status %i es caído", (s) => {
    expect(isServerDown(new ApiError(s, "x"))).toBe(true);
  });
  it.each([400, 401, 404, 409, 500])("status %i no es caído", (s) => {
    expect(isServerDown(new ApiError(s, "x"))).toBe(false);
  });
});