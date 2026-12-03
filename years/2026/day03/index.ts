import { join } from "path";
import { parseFileToGrid } from "../../../helpers/fileParser";
import { Vec2 } from "../../../helpers/vec2";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToGrid(filePath);

  const task1 = part1(input);
  const task2 = part2fast(input); 

  return [task1, task2];
}

function part1(input: string[][]): number {
  const trees = getTreeLocations(input);

  let squares = 0;
  for (let tree of trees) {
    const checkAgainst = trees.filter((t) => t.y === tree.y && t.x > tree.x);
    for (let against of checkAgainst) {
      const dist = against.x - tree.x;
      const bottomLeftPos = Vec2.create(tree.x, tree.y + dist);
      const bottomRightPos = Vec2.create(tree.x + dist, tree.y + dist);
      const bottomLeft = trees.find((t) =>
        t.y === bottomLeftPos.y && t.x === bottomLeftPos.x
      );
      const bottomRight = trees.find((t) =>
        t.y === bottomRightPos.y && t.x === bottomRightPos.x
      );

      if (bottomLeft && bottomRight) squares++;
    }
  }

  return squares;
}

function part2(input: string[][]): number {
  const trees = getTreeLocations(input);
  const uniques: Set<string> = new Set();
  for (let tree of trees) {
    const checkAgainst = trees.filter((t) => t.y !== tree.y || t.x !== tree.x);
    for (let against of checkAgainst) {
      const distX = against.x - tree.x;
      const distY = against.y - tree.y;

      const firstPos = Vec2.create(tree.x, tree.y);
      const secondPos = Vec2.create(firstPos.x + distX, firstPos.y + distY);
      const thirdPos = Vec2.create(secondPos.x - distY, secondPos.y + distX);
      const fourthPos = Vec2.create(thirdPos.x - distX, thirdPos.y - distY);

      const p1 = trees.find((t) => t.y === firstPos.y && t.x === firstPos.x);
      if (!p1) continue;
      const p2 = trees.find((t) => t.y === secondPos.y && t.x === secondPos.x);
      if (!p2) continue;
      const p3 = trees.find((t) => t.y === thirdPos.y && t.x === thirdPos.x);
      if (!p3) continue;
      const p4 = trees.find((t) => t.y === fourthPos.y && t.x === fourthPos.x);
      if (!p4) continue;

      const points = [p1, p2, p3, p4].sort((a, b) => a.x - b.x).sort((a, b) =>
        a.y - b.y
      );
      const key = points.map((p) => `${p.x},${p.y}`).join(",");
      // console.log(key)
      uniques.add(key);
    }
  }
  return uniques.size;
}

function part2fast(input: string[][]): number {
  const trees = getTreeLocationsMap(input);
  let squares = 0;
  const uniques: Set<string> = new Set();
  for (let treeKey of trees.keys()) {
    for (let againstKey of trees.keys()) {
      const tree = trees.get(treeKey);
      const against = trees.get(againstKey);
      if(!tree || !against) continue;
      if(Vec2.equals(tree,against)) continue;

      const distX = against.x - tree.x;
      const distY = against.y - tree.y;

      const firstPos = Vec2.create(tree.x, tree.y);
      const secondPos = Vec2.create(firstPos.x + distX, firstPos.y + distY);
      const thirdPos = Vec2.create(secondPos.x - distY, secondPos.y + distX);
      const fourthPos = Vec2.create(thirdPos.x - distX, thirdPos.y - distY);

      
      const p3 = trees.get(Vec2.toString(thirdPos));
      if (!p3) continue;
      const p4 = trees.get(Vec2.toString(fourthPos));
      if (!p4) continue;
      

      const points = [firstPos, secondPos, thirdPos, fourthPos].sort((a, b) =>
        a.x - b.x
      ).sort((a, b) => a.y - b.y);
      const key = points.map((p) => `${p.x},${p.y}`).join(",");
      uniques.add(key);
      squares++;
    }
  }
  console.log(uniques.size, squares)
  return uniques.size;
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

function getTreeLocationsMap(grid: string[][]): Map<string, Vec2> {
  const trees: Map<string, Vec2> = new Map();

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "#") trees.set(`${x},${y}`, Vec2.create(x,y));
    }
  }

  return trees;
}
