import { describe, it, expect } from "vitest";
import {
  calculateNights,
  calculateTotalPrice,
  isDateInRange,
  doDateRangesOverlap,
  hasBlockedDateInRange,
} from "./dateUtils";

describe("calculateNights", () => {
  it("calculates nights correctly for a 3-night stay", () => {
    expect(calculateNights("2025-01-01", "2025-01-04")).toBe(3);
  });

  it("calculates 1 night for consecutive days", () => {
    expect(calculateNights("2025-01-15", "2025-01-16")).toBe(1);
  });

  it("calculates 7 nights for a week stay", () => {
    expect(calculateNights("2025-02-01", "2025-02-08")).toBe(7);
  });

  it("handles month boundaries correctly", () => {
    expect(calculateNights("2025-01-30", "2025-02-02")).toBe(3);
  });
});

describe("calculateTotalPrice", () => {
  it("calculates price correctly for 3 nights at $100", () => {
    expect(calculateTotalPrice(3, 100)).toBe(300);
  });

  it("calculates price correctly for 1 night at $150", () => {
    expect(calculateTotalPrice(1, 150)).toBe(150);
  });

  it("handles zero nights", () => {
    expect(calculateTotalPrice(0, 100)).toBe(0);
  });

  it("handles decimal prices", () => {
    expect(calculateTotalPrice(2, 99.5)).toBe(199);
  });
});

describe("isDateInRange", () => {
  it("returns true when date is within range", () => {
    expect(isDateInRange("2025-01-15", "2025-01-10", "2025-01-20")).toBe(true);
  });

  it("returns true when date is at range start (inclusive)", () => {
    expect(isDateInRange("2025-01-10", "2025-01-10", "2025-01-20")).toBe(true);
  });

  it("returns false when date is at range end (exclusive)", () => {
    expect(isDateInRange("2025-01-20", "2025-01-10", "2025-01-20")).toBe(false);
  });

  it("returns false when date is before range", () => {
    expect(isDateInRange("2025-01-05", "2025-01-10", "2025-01-20")).toBe(false);
  });

  it("returns false when date is after range", () => {
    expect(isDateInRange("2025-01-25", "2025-01-10", "2025-01-20")).toBe(false);
  });
});

describe("doDateRangesOverlap", () => {
  it("detects overlap when ranges intersect at the end", () => {
    expect(
      doDateRangesOverlap(
        "2025-01-01",
        "2025-01-10",
        "2025-01-05",
        "2025-01-15",
      ),
    ).toBe(true);
  });

  it("detects overlap when ranges intersect at the start", () => {
    expect(
      doDateRangesOverlap(
        "2025-01-10",
        "2025-01-20",
        "2025-01-05",
        "2025-01-15",
      ),
    ).toBe(true);
  });

  it("detects no overlap when ranges are completely separate", () => {
    expect(
      doDateRangesOverlap(
        "2025-01-01",
        "2025-01-05",
        "2025-01-10",
        "2025-01-15",
      ),
    ).toBe(false);
  });

  it("detects no overlap when ranges are adjacent (end meets start)", () => {
    expect(
      doDateRangesOverlap(
        "2025-01-01",
        "2025-01-05",
        "2025-01-05",
        "2025-01-10",
      ),
    ).toBe(false);
  });

  it("detects overlap when one range contains another", () => {
    expect(
      doDateRangesOverlap(
        "2025-01-01",
        "2025-01-20",
        "2025-01-05",
        "2025-01-15",
      ),
    ).toBe(true);
  });

  it("detects overlap when ranges are identical", () => {
    expect(
      doDateRangesOverlap(
        "2025-01-01",
        "2025-01-10",
        "2025-01-01",
        "2025-01-10",
      ),
    ).toBe(true);
  });
});

describe("hasBlockedDateInRange", () => {
  it("returns true when a blocked date falls within range", () => {
    const blockedDates = ["2025-01-15", "2025-01-20"];
    expect(
      hasBlockedDateInRange(blockedDates, "2025-01-10", "2025-01-18"),
    ).toBe(true);
  });

  it("returns false when no blocked dates fall within range", () => {
    const blockedDates = ["2025-01-05", "2025-01-25"];
    expect(
      hasBlockedDateInRange(blockedDates, "2025-01-10", "2025-01-20"),
    ).toBe(false);
  });

  it("returns false for empty blocked dates array", () => {
    expect(hasBlockedDateInRange([], "2025-01-10", "2025-01-20")).toBe(false);
  });

  it("returns true when blocked date is at range start", () => {
    const blockedDates = ["2025-01-10"];
    expect(
      hasBlockedDateInRange(blockedDates, "2025-01-10", "2025-01-20"),
    ).toBe(true);
  });

  it("returns false when blocked date is at range end (exclusive)", () => {
    const blockedDates = ["2025-01-20"];
    expect(
      hasBlockedDateInRange(blockedDates, "2025-01-10", "2025-01-20"),
    ).toBe(false);
  });
});
