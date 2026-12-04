import { join } from "path";
import { parseFileToGrid } from "../../../helpers/fileParser";
import { Vec2 } from "../../../helpers/vec2";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToGrid(filePath);

  return findSquares(input);
}

function findSquares(input: string[][]): [number, number] {
  const trees = getTreeLocations(input);
  const uniques: Set<string> = new Set();
  const part1: Set<string> = new Set();
  function isTree(v: Vec2) {
    if (v.x < 0 || v.x > input[0].length - 1) return false;
    if (v.y < 0 || v.y > input.length - 1) return false;
    return input[v.y][v.x] === "#";
  }

  for (let tree of trees) {
    for (let check of trees) {
      if (Vec2.equals(tree, check)) continue;
      const deltaX = check.x - tree.x;
      const deltaY = check.y - tree.y;

      const c = Vec2.create(check.x - deltaY, check.y + deltaX);
      const d = Vec2.create(c.x - deltaX, c.y - deltaY);

      if (!isTree(c) || !isTree(d)) continue;

      const points = [tree, check, c, d].sort((a, b) => a.x - b.x).sort((
        a,
        b,
      ) => a.y - b.y);
      const key = points.map((p) => `${p.x},${p.y}`).join(",");
      uniques.add(key);
      if (deltaX === 0 || deltaY === 0) part1.add(key);
    }
  }

  return [part1.size, uniques.size];
}

function getTreeLocations(grid: string[][]): Vec2[] {
  const trees: Vec2[] = [];

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "#") trees.push(Vec2.create(x, y));
    }
  }

  return trees;
}
