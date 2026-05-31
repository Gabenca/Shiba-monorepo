import { describe, it, expect } from "vitest";
import {
  computeSibaRatingScore,
  sibaRatingVisitTotal,
} from "./siba-rating.utils";
import {
  SIBA_RATING_POINTS_PER_PLACE_ADDED,
  SIBA_RATING_POINTS_PER_VISIT,
  SIBA_RATING_POINTS_PER_COMMAND,
} from "../constants/siba-rating";

describe("computeSibaRatingScore", () => {
  it("returns 0 for null/undefined", () => {
    expect(computeSibaRatingScore(null)).toBe(0);
    expect(computeSibaRatingScore(undefined)).toBe(0);
  });

  it("computes score from places, visits, and commands", () => {
    const siba = {
      owner_places_count: 2,
      cafe: 3,
      park: 1,
      groomer: 0,
      academy_commands_count: 4,
    };
    const expected =
      2 * SIBA_RATING_POINTS_PER_PLACE_ADDED +
      4 * SIBA_RATING_POINTS_PER_VISIT +
      4 * SIBA_RATING_POINTS_PER_COMMAND;
    expect(computeSibaRatingScore(siba)).toBe(expected);
  });

  it("uses overrides when provided", () => {
    const siba = { owner_places_count: 1, cafe: 0, academy_commands_count: 0 };
    const expected =
      5 * SIBA_RATING_POINTS_PER_PLACE_ADDED +
      0 +
      3 * SIBA_RATING_POINTS_PER_COMMAND;
    expect(
      computeSibaRatingScore(siba, { ownerPlacesCount: 5, commandsLearned: 3 }),
    ).toBe(expected);
  });
});

describe("sibaRatingVisitTotal", () => {
  it("returns 0 for undefined", () => {
    expect(sibaRatingVisitTotal(undefined)).toBe(0);
  });

  it("sums cafe + park + groomer", () => {
    expect(sibaRatingVisitTotal({ cafe: 2, park: 3, groomer: 1 })).toBe(6);
  });
});
