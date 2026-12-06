import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";
import { graphDijkstra } from "../../../helpers/graph/graphDijkstra";

const config = {
  find:  process.env.FILE === "test" ? 7 : 2026,
  id1: {
    x: process.env.FILE === "test" ? 20 : 30,
    y: process.env.FILE === "test" ? 11 : 47,
  },
  id2: {
    x: process.env.FILE === "test" ? 22 : 59,
    y: process.env.FILE === "test" ? 10 : 29,
  },
  id3: {
    x: process.env.FILE === "test" ? 20 : 35,
    y: process.env.FILE === "test" ? 12 : 56,
  },
};

export async function run(dir: string): Promise<[number, string]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);
  let graph = parseLights(input);

  return part_3(graph);
}

function parseLights(input: string[]): Map<number, number[]> {
  const graph: Map<number, number[]> = new Map();
  for (let line of input) {
    let parts = line.split("-");
    let light = parseInt(parts[0]);
    let connections = parts[1].split(",").map((v) => parseInt(v.trim()));

    if (!graph.has(light)) {
      graph.set(light, connections);
    } else {
      const existing = graph.get(light) ?? [];
      const joined = new Set([...existing, ...connections]);
      graph.set(light, [...joined]);
    }

    for (let connection of connections) {
      if (!graph.has(connection)) {
        graph.set(connection, [light]);
      } else {
        const existing = graph.get(connection) ?? [];
        const joined = new Set([...existing, light]);
        graph.set(connection, [...joined]);
      }
    }
  }
  return graph;
}

function part_3(graph: Map<number, number[]>): [number, string] {
  let cornerKeys = [...graph.keys()].filter((k) => graph.get(k)!.length === 2);
  let size = Math.sqrt(graph.size);

  const TL = cornerKeys[0];
  const sides = cornerKeys.slice(1).filter((c) =>
    graphDijkstra(graph, TL, c)!.path.length === size
  );
  const [TR, BL] = sides;
  const BR = cornerKeys.find((c) => c !== TL && c !== TR && c !== BL)!;

  const edgeA = graphDijkstra(graph, TL, BL);
  const edgeB = graphDijkstra(graph, TR, BR);

  let grid = Array.from({ length: size }, () => new Array(size));
  let part1 = -1;
  for (let y = 0; y < size; y++) {
    const path = graphDijkstra(graph, edgeA!.path[y], edgeB!.path[y]);
    grid[y] = [...path!.path];
    if (y === Math.floor(size / 2)) {
      part1 = path!.path[Math.floor(path!.distance / 2)];
    }
  }

  const rotated1 = rotateClockwise(grid);
  const rotated2 = rotateClockwise(rotated1);
  const rotated3 = rotateClockwise(rotated2);

  const base = [grid, rotated1, rotated2, rotated3];
  const all = base.flatMap((g) => [g.map((r) => [...r].reverse())]);
  console.log(all.length)
  let task2 = "none";
  all.forEach((g, i) => {
    let res = find(g, 1);
    if (res != "") task2 = res;
  });

  return [part1, task2];
}

function searchGrid(
  grid: number[][],
  search: number,
): { x: number; y: number } | null {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === search) return { x, y };
    }
  }
  return null;
}

function rotateClockwise(grid: number[][]): number[][] {
  const n = grid.length;
  const rotated: number[][] = Array.from({ length: n }, () => new Array(n));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      // element at (r, c) moves to (c, n - 1 - r)
      rotated[c][n - 1 - r] = grid[r][c];
    }
  }
  return rotated;
}

function find(grid: number[][], search: number): string {
  const id1 = searchGrid(grid, search);
  if (!id1) return "";

  const deltaX = config.id1.x - id1.x;
  const deltaY = config.id1.y - id1.y;

  const id2 = searchGrid(grid, 2);
  const id3 = searchGrid(grid, 3);
  if (!id2 || !id3) return "";

  const real2 = { x: id2.x + deltaX, y: id2.y + deltaY };
  const real3 = { x: id3.x + deltaX, y: id3.y + deltaY };
  if (real2.x !== config.id2.x || real2.y !== config.id2.y) return "";
  if (real3.x !== config.id3.x || real3.y !== config.id3.y) return "";

  const t = searchGrid(grid, config.find);
  return `${t!.y + deltaY},${t!.x + deltaX}`;
}

function find_old(grid: number[][], search: number): string {
  const id1 = searchGrid(grid, search);
  if (!id1) return "";

  const deltaX = 30 - id1.x;
  const deltaY = 47 - id1.y;

  const id2 = searchGrid(grid, 2);
  const id3 = searchGrid(grid, 3);
  if (!id2 || !id3) return "";

  const real2 = { x: id2.x + deltaX, y: id2.y + deltaY };
  const real3 = { x: id3.x + deltaX, y: id3.y + deltaY };
  if (real2.x !== 59 || real2.y !== 29) return "";
  if (real3.x !== 35 || real3.y !== 56) return "";

  //console.log("MATCH delta", deltaX, deltaY);
  const t = searchGrid(grid, 2026);
  //console.log("2026 real", t && { x: t.x + deltaX, y: t.y + deltaY });
  return `${t!.y + deltaY},${t!.x + deltaX}`;
}
