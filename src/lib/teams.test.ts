import { describe, expect, it } from "vitest";
import { distinctColors, pickTeamColor, shareColorWord, TEAM_STYLES, toSavedTeams } from "./teams";

const ORANGE = TEAM_STYLES.findIndex((s) => s.emoji === "🟠");

describe("team colors", () => {
  it("offers orange", () => {
    expect(ORANGE).toBeGreaterThan(2);
    expect(shareColorWord({ name: "כתומים", color: "🟠" }, 0)).toBe("כתום");
  });

  it("gives a free color to the team", () => {
    expect(pickTeamColor([0, 1, 2], 1, ORANGE)).toEqual([0, ORANGE, 2]);
  });

  it("swaps when another team already wears the color", () => {
    expect(pickTeamColor([0, ORANGE, 2], 0, ORANGE)).toEqual([ORANGE, 0, 2]);
    expect(pickTeamColor([0, 1, 2], 2, 0)).toEqual([2, 1, 0]);
  });

  it("repairs duplicate or unknown colors", () => {
    const fixed = distinctColors([0, 0, 99], 3);
    expect(new Set(fixed).size).toBe(3);
    expect(fixed[0]).toBe(0);
    expect(distinctColors([ORANGE, 0, 2], 3)).toEqual([ORANGE, 0, 2]);
    expect(distinctColors([], 3)).toEqual([ORANGE, 2, 0]);
    expect(toSavedTeams([[], [], []]).map((t) => t.color)).toEqual(["🟠", "⚪", "⚫"]);
  });

  it("saves the chosen color with the team", () => {
    const [team] = toSavedTeams([[]], [ORANGE]);
    expect(team).toMatchObject({ name: "כתומים", color: "🟠" });
  });
});
