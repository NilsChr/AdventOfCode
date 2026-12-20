import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";
import { Dijkstras } from "../../../helpers/pathfinding/dijkstra";
import { Vec2 } from "../../../helpers/vec2";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);

  let grids = parseGrids(input);
  let task1 = 1;
  for (let grid of grids) {
    task1 *= part1(grid);
  }

  let task2 = 1;
  /*
  for (let grid of grids) {
    task2 *= brüteForce(grid);
    //break;
  }
    */
  console.log(brüteForce(grids[0]));
  return [task1, task2];
}

function parseGrids(input: string[]) {
  let grids: string[][][] = [];

  let grid: string[][] = [];
  for (let line of input) {
    if (line.length > 0) {
      grid.push(line.split(""));
    } else {
      grids.push(grid);
      grid = [];
    }
  }
  grids.push(grid);
  return grids;
}

function part1(grid: string[][]): number {
  let robots: Vec2[] = [];
  let shelters: Vec2[] = [];

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "@") robots.push(Vec2.create(x, y));
      if (grid[y][x] === "S") shelters.push(Vec2.create(x, y));
    }
  }

  let fewestInstructinos: number = 0;
  for (let robot of robots) {
    for (let shelter of shelters) {
      const path = Dijkstras.findShortestPath(grid, robot, shelter);
      if (path.length > 1) {
        fewestInstructinos += path.length - 1;
      }
    }
  }

  return fewestInstructinos;
}

interface RobotJob {
  pos: Vec2;
  target: Vec2;
  path: Vec2[];
}
function brüteForce(grid: string[][]): number {
  let robots: Vec2[] = [];
  let shelters: Vec2[] = [];

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "@") robots.push(Vec2.create(x, y));
      if (grid[y][x] === "S") shelters.push(Vec2.create(x, y));
    }
  }

  const robotJobs: RobotJob[] = [];
  for (let robot of robots) {
    for (let shelter of shelters) {
      const path = Dijkstras.findShortestPath(grid, robot, shelter);
      if (path.length > 1) {
        //console.log(path);
        robotJobs.push({
          pos: Vec2.copy(robot),
          target: Vec2.copy(path[path.length - 1]),
          path: path,
        });
      }
    }
  }

  let directions = [
    Vec2.create(-1, 0),
    Vec2.create(0, -1),
    Vec2.create(1, 0),
    Vec2.create(0, 1),
  ];

  const visited: Set<string> = new Set();

  function moveRobots(robotJobs: RobotJob[], steps: Vec2[]): Vec2[] {
    if (
      robotJobs.filter((r) => Vec2.equals(r.pos, r.target)).length ===
        robotJobs.length
    ) {
      console.log("TARGET!");
      return steps;
    }

    let shortest: number = Infinity;
    let shortestIndex = -1;
    for (let i = 0; i < robotJobs.length; i++) {
      if (robotJobs[i].path.length < shortest && robotJobs[i].path.length > 1) {
        shortest = robotJobs[i].path.length;
        shortestIndex = i;
      }
    }

    const key = robotJobs.map((p) => Vec2.toString(p.pos)).join(";");
    if (visited.has(key)) {
      console.log('VISTITED', key)
      return []
    }
    visited.add(key);

    const job = robotJobs[shortestIndex];
    const path = job.path;
    //console.log('PATH', path)
    const delta = Vec2.subtract(path[1], job.pos);

    for (let job of robotJobs) {
      const nextPos = Vec2.add(job.pos, delta);
      if (grid[nextPos.y][nextPos.x] === "#") continue;
      job.pos = nextPos;
      job.path = Dijkstras.findShortestPath(grid, job.pos, job.target);
    }

    return moveRobots(robotJobs, [...steps, delta]);
  }

  let m = moveRobots(robotJobs, []);
  console.log(m.length);
  return m.length;

  /*
  function moveRobots(dir: Vec2, robotJobs: RobotJob[], steps: Vec2[]): Vec2[] {
    if (
      robotJobs.filter((r) => Vec2.equals(r.pos, r.target)).length ===
        robotJobs.length
    ) return steps;
    for (let job of robotJobs) {
      const nextPos = Vec2.add(job.pos, dir);
      if (grid[nextPos.y][nextPos.x] === "#") continue;
      job.pos = nextPos;
    }

    const key = robotJobs.map((p) => Vec2.toString(p.pos)).join(",");
    if (visited.has(key)) return [];
    visited.add(key);

    for (let dir of directions) {
      const m = moveRobots(
        dir,
        robotJobs.map((j) => ({ ...j, pos: Vec2.copy(j.pos) })),
        [...steps, dir],
      );
      if (m.length > 0) return m;
    }

    return [];
  }

  const instructions: Vec2[][] = [];
  for (let dir of directions) {
    instructions.push(
      moveRobots(dir, robotJobs.map((j) => ({ ...j, pos: Vec2.copy(j.pos) })), [
        dir,
      ]),
    );
  }

  //console.log(instructions)
  const lengths = instructions.filter((a) => a.length > 1).map((a) => a.length);
  const shortest = Math.min(...lengths);
  console.log("Shortest: ", shortest);
  return shortest;
  */
}
