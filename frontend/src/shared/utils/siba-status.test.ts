import { describe, it, expect } from "vitest";
import {
  getSibaStatus,
  getSibaStatusColor,
  isGreenStatus,
  SHIBA_STATUSES,
} from "./siba-status";
import type { SibaStatus } from "../types";

describe("getSibaStatus", () => {
  it("returns existing status from siba", () => {
    expect(getSibaStatus({ status: "training", want_to_walk: false })).toBe("training");
  });

  it("falls back to walk when want_to_walk is true", () => {
    expect(getSibaStatus({ status: null, want_to_walk: true })).toBe("walk");
  });

  it("returns null when no status and not want_to_walk", () => {
    expect(getSibaStatus({ status: null, want_to_walk: false })).toBeNull();
  });
});

describe("getSibaStatusColor", () => {
  it("returns color for known status", () => {
    expect(getSibaStatusColor("walk")).toBe("#4ADE80");
  });

  it("returns default color for unknown status", () => {
    expect(getSibaStatusColor("unknown" as SibaStatus)).toBe("#74736E");
  });
});

describe("isGreenStatus", () => {
  it("returns true for walk, girls_only, boys_only", () => {
    expect(isGreenStatus("walk")).toBe(true);
    expect(isGreenStatus("girls_only")).toBe(true);
    expect(isGreenStatus("boys_only")).toBe(true);
  });

  it("returns false for other statuses", () => {
    expect(isGreenStatus("angry")).toBe(false);
    expect(isGreenStatus("sick")).toBe(false);
    expect(isGreenStatus(null)).toBe(false);
  });
});

describe("SHIBA_STATUSES", () => {
  it("contains expected statuses", () => {
    const ids = SHIBA_STATUSES.map((s) => s.id);
    expect(ids).toContain("walk");
    expect(ids).toContain("training");
    expect(ids).toContain("angry");
  });
});
