import type { BalancePlayer } from "./balance";
import { POSITION_EMOJI, POSITIONS, type SavedTeam } from "./types";

export const TEAM_STYLES = [
  { name: "שחורים", emoji: "⚫", swatch: "bg-zinc-900", header: "bg-zinc-900 text-white" },
  { name: "כחולים", emoji: "🔵", swatch: "bg-blue-600", header: "bg-blue-600 text-white" },
  { name: "לבנים", emoji: "⚪", swatch: "bg-white ring-1 ring-zinc-300", header: "bg-zinc-50" },
  // Extra colors a team can be switched to with the pencil; new ones go at the end, the indexes are stored.
  { name: "כתומים", emoji: "🟠", swatch: "bg-orange-500", header: "bg-orange-500 text-white" },
  { name: "אדומים", emoji: "🔴", swatch: "bg-red-600", header: "bg-red-600 text-white" },
  { name: "צהובים", emoji: "🟡", swatch: "bg-yellow-400", header: "bg-yellow-400 text-zinc-900" },
  { name: "ירוקים", emoji: "🟢", swatch: "bg-green-600", header: "bg-green-600 text-white" },
];

/**
 * Gives team `team` the color `color`. If another team wears it, that team takes the old color instead,
 * so the teams always have different colors.
 */
export function pickTeamColor(colors: number[], team: number, color: number): number[] {
  const next = colors.slice();
  const other = next.indexOf(color);
  if (other >= 0 && other !== team) next[other] = next[team];
  next[team] = color;
  return next;
}

/** Makes sure every team has a known color and no two teams share one (old or broken data falls back to free colors). */
export function distinctColors(colors: number[], count: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const c = colors[i];
    if (c !== undefined && c >= 0 && c < TEAM_STYLES.length && !out.includes(c)) out.push(c);
    else {
      const free = (j: number) => !out.includes(j) && !colors.slice(i + 1).includes(j);
      out.push(DEFAULT_COLORS.find(free) ?? TEAM_STYLES.findIndex((_, j) => free(j)));
    }
  }
  return out;
}

/** Colors of a new split, by TEAM_STYLES index: orange, white, black (orange replaced blue, 2026-11-30). */
export const DEFAULT_COLORS = [3, 2, 0];

export function teamStyle(index: number) {
  return TEAM_STYLES[index % TEAM_STYLES.length];
}

/** `colors[i]` is the TEAM_STYLES index worn by team i (they can be swapped); default is DEFAULT_COLORS. */
export function toSavedTeams(teams: BalancePlayer[][], colors?: number[]): SavedTeam[] {
  return teams.map((players, i) => ({
    name: teamStyle(colors?.[i] ?? DEFAULT_COLORS[i] ?? i).name,
    color: teamStyle(colors?.[i] ?? DEFAULT_COLORS[i] ?? i).emoji,
    total: players.reduce((s, p) => s + p.rating, 0),
    players: players.map(({ id, name, rating, positions }) => ({ id, name, rating, positions })),
  }));
}

const COLOR_WORD: Record<string, string> = {
  "⚫": "שחור",
  "🔵": "כחול",
  "⚪": "לבן",
  "🟠": "כתום",
  "🔴": "אדום",
  "🟡": "צהוב",
  "🟢": "ירוק",
};

/** Spaces between columns; tabs looked bad in WhatsApp. */
const COLUMN_GAP = 5;

/**
 * WhatsApp message with the teams side by side, as the group writes it: a row of colors, then one row per place.
 * Each column is padded to its longest name plus a few spaces, so the columns roughly line up.
 * No ratings or averages, those stay in the app.
 */
export function shareColorWord(team: Pick<SavedTeam, "name" | "color">, index: number): string {
  return COLOR_WORD[team.color] ?? (team.name || teamStyle(index).name);
}

export function shareText(teams: SavedTeam[]): string {
  const columns = teams.map((t, i) => [shareColorWord(t, i), ...t.players.map((p) => p.name)]);
  const widths = columns.map((col) => Math.max(...col.map((cell) => cell.length)));
  const rows = Math.max(0, ...columns.map((col) => col.length));
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    const cells = columns.map((col, c) => (col[r] ?? "").padEnd(widths[c] + COLUMN_GAP));
    lines.push(cells.join("").trimEnd());
  }
  return lines.join("\n");
}

/** The color order of saved teams, for reopening them with the colors they had. */
export function savedColorOrder(teams: SavedTeam[]): number[] {
  return teams.map((t, i) => {
    const found = TEAM_STYLES.findIndex((s) => s.emoji === t.color);
    return found >= 0 ? found : i % TEAM_STYLES.length;
  });
}

export function positionSummary(players: { positions: SavedTeam["players"][number]["positions"] }[]): string {
  return POSITIONS.map((pos) => {
    const count = players.filter((p) => p.positions[0] === pos).length;
    return count ? `${POSITION_EMOJI[pos]}${count}` : "";
  })
    .filter(Boolean)
    .join(" ");
}
