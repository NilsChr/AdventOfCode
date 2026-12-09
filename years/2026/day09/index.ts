import { join } from "path";
import { parseFileToGrid } from "../../../helpers/fileParser";
import { Vec2 } from "../../../helpers/vec2";
import { debugGrid } from "../../../helpers/debug";
import { solveLoop } from "./ai_help";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToGrid(filePath);

  let changes: number;
  do {
    changes = processGrid(input);
  } while (changes > 0);

  let task1 = calculateCost(input);

  const filled = solveLoop(input);
  let part2 = 0;
  if (filled) part2 = calculateCost(filled);

  return [task1, part2];
}

function task2(input: string[][]): string[][] | null {
  const region = regionOf(input, ".");

  // All regions filled: accept only if the pipes form one network
  if (region.length === 0) {
    return isSingleNetwork(input) ? input : null;
  }

  const cropped = cropRegion(input, region);
  const candidates = fillRegion(cropped.grid, region, cropped.offset);

  for (const r of candidates) {
    if (!validateRegion(r, region, cropped.offset)) continue;

    const next = writeBack(input, r, region, cropped.offset); // copy, input untouched
    const result = task2(next);
    if (result) return result; // first complete solution wins
  }

  return null; // no candidate for this region leads to a full solution
}

function writeBack(
  input: string[][],
  solved: string[][],
  region: Vec2[],
  offset: Vec2,
): string[][] {
  const out = input.map((row) => [...row]); // copy, so input stays untouched
  for (const p of region) {
    const x = p.x - offset.x;
    const y = p.y - offset.y;
    out[p.y][p.x] = solved[y][x];
  }
  return out;
}

function processGrid(grid: string[][]): number {
  let changes: number = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] !== ".") continue;

      const tileLeft = getTile(grid, Vec2.create(x - 1, y));
      const tileRight = getTile(grid, Vec2.create(x + 1, y));
      const tileTop = getTile(grid, Vec2.create(x, y - 1));
      const tileBottom = getTile(grid, Vec2.create(x, y + 1));

      let possible: string[] = [];
      if (
        connectableFromLeft(tileRight, false) &&
        connectableFromTop(tileBottom, false)
      ) {
        possible.push("F");
      }
      if (
        connectableFromRight(tileLeft, false) &&
        connectableFromTop(tileBottom, false)
      ) {
        possible.push("7");
      }
      if (
        connectableFromRight(tileLeft, false) &&
        connectableFromBottom(tileTop, false)
      ) {
        possible.push("J");
      }
      if (
        connectableFromLeft(tileRight, false) &&
        connectableFromBottom(tileTop, false)
      ) {
        possible.push("L");
      }
      if (
        connectableFromTop(tileBottom, false) &&
        connectableFromBottom(tileTop, false)
      ) {
        possible.push("|");
      }
      if (
        connectableFromLeft(tileRight, false) &&
        connectableFromRight(tileLeft, false)
      ) {
        possible.push("-");
      }

      if (possible.length === 1) {
        grid[y][x] = possible[0];
        changes++;
        continue;
      }

      possible = [];
      if (
        connectableFromLeft(tileRight, true) &&
        connectableFromTop(tileBottom, true)
      ) {
        possible.push("F");
      }
      if (
        connectableFromRight(tileLeft, true) &&
        connectableFromTop(tileBottom, true)
      ) {
        possible.push("7");
      }
      if (
        connectableFromRight(tileLeft, true) &&
        connectableFromBottom(tileTop, true)
      ) {
        possible.push("J");
      }
      if (
        connectableFromLeft(tileRight, true) &&
        connectableFromBottom(tileTop, true)
      ) {
        possible.push("L");
      }
      if (
        connectableFromTop(tileBottom, true) &&
        connectableFromBottom(tileTop, true)
      ) {
        possible.push("|");
      }
      if (
        connectableFromLeft(tileRight, true) &&
        connectableFromRight(tileLeft, true)
      ) {
        possible.push("-");
      }

      if (possible.length === 1) {
        grid[y][x] = possible[0];
        changes++;
      }
    }
  }

  return changes;
}

function getTile(grid: string[][], pos: Vec2): string | null {
  if (pos.x < 0 || pos.x > grid[0].length - 1) return null;
  if (pos.y < 0 || pos.y > grid.length - 1) return null;
  return grid[pos.y][pos.x];
}

function connectableFromLeft(c: string | null, includeOpen: boolean) {
  if (c === null) return false;
  if (includeOpen) return [".", "-", "7", "J"].includes(c);
  return ["-", "7", "J"].includes(c);
}

function connectableFromRight(c: string | null, includeOpen: boolean) {
  if (c === null) return false;
  if (includeOpen) return [".", "-", "L", "F"].includes(c);
  return ["-", "L", "F"].includes(c);
}

function connectableFromBottom(c: string | null, includeOpen: boolean) {
  if (c === null) return false;
  if (includeOpen) return [".", "|", "7", "F"].includes(c);
  return ["|", "7", "F"].includes(c);
}

function connectableFromTop(c: string | null, includeOpen: boolean) {
  if (c === null) return false;
  if (includeOpen) return [".", "|", "J", "L"].includes(c);
  return ["|", "J", "L"].includes(c);
}

function calculateCost(grid: string[][]): number {
  let cost = 0;

  let costs: any = {
    "|": 2,
    "-": 3,
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13,
  };

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "#") continue;
      if (grid[y][x] === ".") continue;

      let positionFactor = 1 + (y * 1) + (x * 1000);
      cost += costs[grid[y][x]] * positionFactor;
    }
  }

  return cost;
}

function fillRegion(
  grid: string[][],
  region: Vec2[],
  offset: Vec2,
): string[][][] {
  let nextPos: Vec2 | null = null;
  for (const p of region) {
    const x = p.x - offset.x;
    const y = p.y - offset.y;
    if (grid[y]?.[x] === ".") {
      nextPos = Vec2.create(x, y);
      break;
    }
  }

  if (!nextPos) {
    return validateRegion(grid, region, offset) ? [grid] : [];
  }

  const out: string[][][] = [];
  const chars = ["-", "|", "7", "F", "L", "J"];
  for (const c of chars) {
    const next = grid.map((row) => [...row]);
    next[nextPos.y][nextPos.x] = c;
    if (!placementOk(next, nextPos.x, nextPos.y)) continue;
    out.push(...fillRegion(next, region, offset));
  }

  return out;
}

function validateRegion(
  grid: string[][],
  region: Vec2[],
  offset: Vec2,
): boolean {
  if (grid.length === 0) return false;

  // Region cells in original coordinates, for "is this neighbour in the region?"
  const inRegion = new Set(region.map((p) => `${p.x},${p.y}`));
  let touchesOutside = false;

  for (const p of region) {
    const x = p.x - offset.x;
    const y = p.y - offset.y;

    if (y < 0 || y >= grid.length || x < 0 || x >= grid[y].length) return false;

    const here = grid[y][x];
    const tileLeft = getTile(grid, Vec2.create(x - 1, y));
    const tileRight = getTile(grid, Vec2.create(x + 1, y));
    const tileTop = getTile(grid, Vec2.create(x, y - 1));
    const tileBottom = getTile(grid, Vec2.create(x, y + 1));

    // Closed sides: a neighbour must not point into a side this tile doesn't open to
    if (
      !connectableFromLeft(here, false) && connectableFromRight(tileLeft, false)
    ) return false;
    if (
      !connectableFromRight(here, false) &&
      connectableFromLeft(tileRight, false)
    ) return false;
    if (
      !connectableFromTop(here, false) && connectableFromBottom(tileTop, false)
    ) return false;
    if (
      !connectableFromBottom(here, false) &&
      connectableFromTop(tileBottom, false)
    ) return false;

    // Open sides: the neighbour must open back toward this tile.
    // If that neighbour is not part of the region, this region connects to the outside.
    switch (here) {
      case "-":
        if (
          !(connectableFromRight(tileLeft, false) &&
            connectableFromLeft(tileRight, false))
        ) return false;
        break;
      case "|":
        if (
          !(connectableFromTop(tileBottom, false) &&
            connectableFromBottom(tileTop, false))
        ) return false;
        break;
      case "F":
        if (
          !(connectableFromLeft(tileRight, false) &&
            connectableFromTop(tileBottom, false))
        ) return false;
        break;
      case "7":
        if (
          !(connectableFromRight(tileLeft, false) &&
            connectableFromTop(tileBottom, false))
        ) return false;
        break;
      case "L":
        if (
          !(connectableFromLeft(tileRight, false) &&
            connectableFromBottom(tileTop, false))
        ) return false;
        break;
      case "J":
        if (
          !(connectableFromRight(tileLeft, false) &&
            connectableFromBottom(tileTop, false))
        ) return false;
        break;
      default:
        return false;
    }

    // Record any open side that leads outside the region
    if (
      connectableFromLeft(here, false) && !inRegion.has(`${p.x - 1},${p.y}`)
    ) touchesOutside = true;
    if (
      connectableFromRight(here, false) && !inRegion.has(`${p.x + 1},${p.y}`)
    ) touchesOutside = true;
    if (connectableFromTop(here, false) && !inRegion.has(`${p.x},${p.y - 1}`)) {
      touchesOutside = true;
    }
    if (
      connectableFromBottom(here, false) && !inRegion.has(`${p.x},${p.y + 1}`)
    ) touchesOutside = true;
  }

  return touchesOutside;
}

// From Claude:

const DIRS = [
  Vec2.create(1, 0),
  Vec2.create(-1, 0),
  Vec2.create(0, 1),
  Vec2.create(0, -1),
];

function inBounds(grid: string[][], p: Vec2): boolean {
  return p.y >= 0 && p.y < grid.length && p.x >= 0 && p.x < grid[p.y].length;
}

function keyOf(p: Vec2): string {
  return `${p.x},${p.y}`;
}

// First cell (row-major) holding `target`, or null if there is none.
export function findFirst(grid: string[][], target: string): Vec2 | null {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === target) return Vec2.create(x, y);
    }
  }
  return null;
}

// BFS flood fill from `start` over 4-neighbours with the same character.
// `seen` is shared across calls so several regions can be collected without overlap.
export function floodFill(
  grid: string[][],
  start: Vec2,
  seen: Set<string> = new Set(),
): Vec2[] {
  if (!inBounds(grid, start)) return [];
  const target = grid[start.y][start.x];

  const queue: Vec2[] = [start];
  seen.add(keyOf(start));

  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    for (const d of DIRS) {
      const next = Vec2.create(cur.x + d.x, cur.y + d.y);
      if (
        inBounds(grid, next) &&
        grid[next.y][next.x] === target &&
        !seen.has(keyOf(next))
      ) {
        seen.add(keyOf(next));
        queue.push(next);
      }
    }
  }

  return queue;
}

// Convenience: the connected region containing the first cell that equals `target`.
export function regionOf(grid: string[][], target: string): Vec2[] {
  const start = findFirst(grid, target);
  return start ? floodFill(grid, start) : [];
}

// Every connected region made of `target` characters.
export function allRegions(grid: string[][], target: string): Vec2[][] {
  const seen = new Set<string>();
  const regions: Vec2[][] = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const p = Vec2.create(x, y);
      if (grid[y][x] === target && !seen.has(keyOf(p))) {
        regions.push(floodFill(grid, p, seen));
      }
    }
  }
  return regions;
}

export function printRegion(
  grid: string[][],
  region: Vec2[],
  padding: number = 1,
): string {
  if (region.length === 0) return "";

  // Bounding box of the region
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;
  for (const p of region) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  // Expand by the padding, clamped to the grid
  const x0 = Math.max(0, minX - padding);
  const y0 = Math.max(0, minY - padding);
  const x1 = maxX + padding;
  const y1 = Math.min(grid.length - 1, maxY + padding);

  const lines: string[] = [];
  for (let y = y0; y <= y1; y++) {
    const row = grid[y];
    let line = "";
    for (let x = x0; x <= Math.min(x1, row.length - 1); x++) {
      line += row[x];
    }
    lines.push(line);
  }

  const out = lines.join("\n");
  console.log(out);
  return out;
}

interface CropResult {
  grid: string[][];
  offset: Vec2; // top-left of the crop in the original grid
}

export function cropRegion(
  grid: string[][],
  region: Vec2[],
  padding: number = 1,
): CropResult {
  if (region.length === 0) {
    return { grid: [], offset: Vec2.create(0, 0) };
  }

  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;
  for (const p of region) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  const x0 = Math.max(0, minX - padding);
  const y0 = Math.max(0, minY - padding);
  const x1 = maxX + padding;
  const y1 = Math.min(grid.length - 1, maxY + padding);

  const cropped: string[][] = [];
  for (let y = y0; y <= y1; y++) {
    const row = grid[y];
    const line: string[] = [];
    for (let x = x0; x <= Math.min(x1, row.length - 1); x++) {
      line.push(row[x]);
    }
    cropped.push(line);
  }

  return { grid: cropped, offset: Vec2.create(x0, y0) };
}

// Which sides each pipe opens to
const OPENS: Record<string, string> = {
  "-": "LR",
  "|": "UD",
  F: "RD",
  "7": "LD",
  L: "UR",
  J: "UL",
};

const NEIGHBOURS = [
  { dx: 0, dy: -1, side: "U", back: "D" },
  { dx: 1, dy: 0, side: "R", back: "L" },
  { dx: 0, dy: 1, side: "D", back: "U" },
  { dx: -1, dy: 0, side: "L", back: "R" },
];

// Checks the tile just placed at (x, y) against neighbours that are already filled.
function placementOk(grid: string[][], x: number, y: number): boolean {
  const opens = OPENS[grid[y][x]] ?? "";
  for (const n of NEIGHBOURS) {
    const nc = grid[y + n.dy]?.[x + n.dx];
    if (nc === undefined) {
      // Outside the crop: the pipe may not open toward it
      if (opens.includes(n.side)) return false;
      continue;
    }
    if (nc === ".") continue; // not decided yet
    const connects = (OPENS[nc] ?? "").includes(n.back);
    if (opens.includes(n.side) !== connects) return false;
  }
  return true;
}

// Follows pipe connections from `start` and returns how many pipe cells are reachable.
function countConnectedPipes(grid: string[][], start: Vec2): number {
  const seen = new Set<string>([`${start.x},${start.y}`]);
  const queue: Vec2[] = [start];

  for (let head = 0; head < queue.length; head++) {
    const { x, y } = queue[head];
    const here = grid[y][x];

    const moves = [
      {
        dx: 0,
        dy: -1,
        open: connectableFromTop(here, false),
        back: (t: string | null) => connectableFromBottom(t, false),
      },
      {
        dx: 1,
        dy: 0,
        open: connectableFromRight(here, false),
        back: (t: string | null) => connectableFromLeft(t, false),
      },
      {
        dx: 0,
        dy: 1,
        open: connectableFromBottom(here, false),
        back: (t: string | null) => connectableFromTop(t, false),
      },
      {
        dx: -1,
        dy: 0,
        open: connectableFromLeft(here, false),
        back: (t: string | null) => connectableFromRight(t, false),
      },
    ];

    for (const m of moves) {
      if (!m.open) continue;
      const nx = x + m.dx;
      const ny = y + m.dy;
      if (!m.back(getTile(grid, Vec2.create(nx, ny)))) continue;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(Vec2.create(nx, ny));
    }
  }

  return queue.length;
}

function isSingleNetwork(grid: string[][]): boolean {
  let total = 0;
  let start: Vec2 | null = null;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "." || grid[y][x] === "#") continue;
      total++;
      if (!start) start = Vec2.create(x, y);
    }
  }
  return start !== null && countConnectedPipes(grid, start) === total;
}


