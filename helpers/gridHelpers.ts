import { Vec2 } from "./vec2";

export function getNeighbourCoords(grid: string[][] | number[][], pos: Vec2, diagonals: boolean = false): Vec2[] {
    const neighbours: Vec2[] = [];
    const { x, y } = pos;

    let directions: Vec2[] = [
        { x: x, y: y - 1 }, // Up
        { x: x, y: y + 1 }, // Down
        { x: x - 1, y: y }, // Left
        { x: x + 1, y: y }, // Right
    ];

    if (diagonals) {
        directions = [...directions,
        { x: x - 1, y: y - 1 }, // Top-left
        { x: x + 1, y: y - 1 }, // Top-right
        { x: x - 1, y: y + 1 }, // Bottom-left
        { x: x + 1, y: y + 1 }, // Bottom-right
        ]
    }

    for (const dir of directions) {
        if (
            dir.y >= 0 && dir.y < grid.length &&
            dir.x >= 0 && dir.x < grid[dir.y].length
        ) {
            neighbours.push(dir);
        }
    }

    return neighbours;
}

/**
 * Fast way to keep track of visited nodes on a grid  
 */
export function createBoolGrid(rows: number, cols: number): boolean[][] {
    return Array.from({ length: rows }, () => Array(cols).fill(false));
}

export function createStringGrid(rows: number, cols: number, char: string): string[][] {
    return Array.from({ length: rows }, () => Array(cols).fill(char));
}

export function findCellsByValue(grid: string[][], value: string): Vec2[] {
    const out: Vec2[] = [];
    for(let y = 0; y < grid.length; y++) {
        for(let x = 0; x < grid[0].length; x++) {
            if(grid[y][x] === value) out.push(Vec2.create(x,y));
        }      
    }
    return out;
}

export type Degrees = 90 | 180 | 270;

// One clockwise quarter turn. Works for non-square grids too.
function rotateQuarterTurn<T>(grid: T[][]): T[][] {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;
  const rotated: T[][] = Array.from({ length: cols }, () => new Array<T>(rows));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = grid[r][c];
    }
  }
  return rotated;
}

/**
 * Rotates a grid clockwise by the given number of degrees.
 */
export function rotateGrid<T>(grid: T[][], degrees: Degrees): T[][] {
  const quarterTurns = degrees / 90;
  let result = grid;
  for (let i = 0; i < quarterTurns; i++) {
    result = rotateQuarterTurn(result);
  }
  return result;
}