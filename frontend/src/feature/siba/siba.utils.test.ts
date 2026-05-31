import { describe, it, expect } from "vitest";
import {
  visitStatsTotal,
  profileDisplayNameFromContext,
  friendsListTitle,
  friendsListFromMode,
  getSibaStatusStyleClasses,
} from "./siba.utils";

describe("visitStatsTotal", () => {
  it("returns 0 for undefined", () => {
    expect(visitStatsTotal(undefined)).toBe(0);
  });

  it("sums cafe + park + groomer", () => {
    expect(visitStatsTotal({ cafe: 1, park: 2, groomer: 3 })).toBe(6);
  });
});

describe("profileDisplayNameFromContext", () => {
  it("returns kennelName in breeder view", () => {
    expect(
      profileDisplayNameFromContext({ isBreederView: true, kennelName: "Kennel", sibaName: "Siba" }),
    ).toBe("Kennel");
  });

  it("returns sibaName in normal view", () => {
    expect(
      profileDisplayNameFromContext({ isBreederView: false, sibaName: "Siba" }),
    ).toBe("Siba");
  });

  it("returns empty string when no name provided", () => {
    expect(profileDisplayNameFromContext({ isBreederView: false })).toBe("");
  });
});

describe("friendsListTitle", () => {
  it("returns Подписчики for followers", () => {
    expect(friendsListTitle("followers")).toBe("Подписчики");
  });

  it("returns Подписки for followings", () => {
    expect(friendsListTitle("followings")).toBe("Подписки");
  });

  it("returns Подписки for null", () => {
    expect(friendsListTitle(null)).toBe("Подписки");
  });
});

describe("friendsListFromMode", () => {
  const followers = [{ id: "1" }, { id: "2" }] as unknown as Parameters<typeof friendsListFromMode>[1];
  const followings = [{ id: "3" }] as unknown as Parameters<typeof friendsListFromMode>[2];

  it("returns followers list", () => {
    expect(friendsListFromMode("followers", followers, followings)).toBe(followers);
  });

  it("returns followings list", () => {
    expect(friendsListFromMode("followings", followers, followings)).toBe(followings);
  });

  it("returns empty array for null", () => {
    expect(friendsListFromMode(null, followers, followings)).toEqual([]);
  });
});

describe("getSibaStatusStyleClasses", () => {
  it("returns undefined classes when status is null", () => {
    const result = getSibaStatusStyleClasses({}, null);
    expect(result.statusToneClass).toBeUndefined();
    expect(result.statusCapsuleToneClass).toBeUndefined();
    expect(result.statusDotToneClass).toBeUndefined();
  });

  it("returns mapped classes when status exists", () => {
    const stls: Record<string, string> = {
      statusWalk: "walk-class",
      statusCapsuleWalk: "capsule-walk",
      statusDotWalk: "dot-walk",
    };
    const result = getSibaStatusStyleClasses(stls, "walk");
    expect(result.statusToneClass).toBe("walk-class");
    expect(result.statusCapsuleToneClass).toBe("capsule-walk");
    expect(result.statusDotToneClass).toBe("dot-walk");
  });
});
