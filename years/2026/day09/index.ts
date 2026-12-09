import { join } from "path";
import { parseFileToGrid } from "../../../helpers/fileParser";
import { Vec2 } from "../../../helpers/vec2";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToGrid(filePath);

  let changes: number;
  do {
    changes = processGrid(input);
  } while (changes > 0);

  return [calculateCost(input), 0];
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
      console.log(
        `key: ${grid[y][x]} -> ${
          costs[grid[y][x]]
        } -> x:${x}, y:${y} => ${positionFactor} = ${cost}`,
      );
      cost += costs[grid[y][x]] * positionFactor;
    }
  }

  return cost;
}
