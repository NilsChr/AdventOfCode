// Part 2 solver: every non-# cell gets exactly two connections, and all of them
// form ONE closed loop. Works on edges between cells instead of on tile shapes.

const UNKNOWN = 0, ON = 1, OFF = 2;

// Side order: up, right, down, left
const OPENS: Record<string, number[]> = {
  "|": [0, 2], "-": [1, 3], F: [1, 2], "7": [2, 3], L: [0, 1], J: [0, 3],
};
const SHAPE: Record<string, string> = {
  "0,2": "|", "1,3": "-", "1,2": "F", "2,3": "7", "0,1": "L", "0,3": "J",
};

export function solveLoop(input: string[][]): string[][] | null {
  const H = input.length, W = input[0].length;
  const N = H * W;

  // Edge ids: horizontal edge right of (x,y) = y*W + x, vertical edge below (x,y) = N + y*W + x
  const edge = new Int8Array(2 * N);
  // cellEdge[i*4 + side] = edge id, or -1 at the border
  const cellEdge = new Int32Array(N * 4).fill(-1);
  const edgeCells = new Int32Array(4 * N); // two cells per edge
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (x < W - 1) {
        const e = i;
        cellEdge[i * 4 + 1] = e; cellEdge[(i + 1) * 4 + 3] = e;
        edgeCells[e * 2] = i; edgeCells[e * 2 + 1] = i + 1;
      }
      if (y < H - 1) {
        const e = N + i;
        cellEdge[i * 4 + 2] = e; cellEdge[(i + W) * 4 + 0] = e;
        edgeCells[e * 2] = i; edgeCells[e * 2 + 1] = i + W;
      }
    }
  }

  const wall = new Uint8Array(N);
  let traceCells = 0;
  for (let i = 0; i < N; i++) {
    if (input[Math.floor(i / W)][i % W] === "#") wall[i] = 1;
    else traceCells++;
  }

  // partner[c] = other end of the path segment that ends at c (c itself if c is unconnected)
  const partner = new Int32Array(N);
  for (let i = 0; i < N; i++) partner[i] = i;
  let onCount = 0;

  // Undo log: [kind, index, oldValue] triples. kind 0 = edge, 1 = partner, 2 = onCount
  const trail: number[] = [];
  const queue: number[] = [];

  function degree(c: number): number {
    let d = 0;
    for (let s = 0; s < 4; s++) {
      const e = cellEdge[c * 4 + s];
      if (e >= 0 && edge[e] === ON) d++;
    }
    return d;
  }

  function setOff(e: number): boolean {
    if (edge[e] === OFF) return true;
    if (edge[e] === ON) return false;
    trail.push(0, e, edge[e]);
    edge[e] = OFF;
    queue.push(edgeCells[e * 2], edgeCells[e * 2 + 1]);
    return true;
  }

  function setOn(e: number): boolean {
    if (edge[e] === ON) return true;
    if (edge[e] === OFF) return false;
    const a = edgeCells[e * 2], b = edgeCells[e * 2 + 1];
    if (wall[a] || wall[b]) return false;
    if (degree(a) >= 2 || degree(b) >= 2) return false;
    const pa = partner[a], pb = partner[b];

    // Closing a loop is only allowed if it is the final, complete loop
    if (pa === b && onCount + 1 !== traceCells) return false;

    trail.push(0, e, edge[e]);
    edge[e] = ON;
    trail.push(2, 0, onCount);
    onCount++;
    if (pa !== b) {
      trail.push(1, pa, partner[pa], 1, pb, partner[pb]);
      partner[pa] = pb;
      partner[pb] = pa;
      // If the two new ends are neighbours, the edge between them would close a small loop
      if (onCount + 1 !== traceCells) {
        for (let s = 0; s < 4; s++) {
          const e2 = cellEdge[pa * 4 + s];
          if (e2 < 0 || edge[e2] !== UNKNOWN) continue;
          const other = edgeCells[e2 * 2] === pa ? edgeCells[e2 * 2 + 1] : edgeCells[e2 * 2];
          if (other === pb && !setOff(e2)) return false;
        }
      }
    }
    queue.push(a, b);
    return true;
  }

  // Each cell needs exactly 2 ON edges (walls need 0)
  function propagate(): boolean {
    while (queue.length > 0) {
      const c = queue.pop()!;
      let on = 0, unknown = 0;
      for (let s = 0; s < 4; s++) {
        const e = cellEdge[c * 4 + s];
        if (e < 0) continue;
        if (edge[e] === ON) on++;
        else if (edge[e] === UNKNOWN) unknown++;
      }
      const need = wall[c] ? 0 : 2;
      if (on > need || on + unknown < need) return false;
      if (unknown === 0) continue;
      if (on === need) {
        for (let s = 0; s < 4; s++) {
          const e = cellEdge[c * 4 + s];
          if (e >= 0 && edge[e] === UNKNOWN && !setOff(e)) return false;
        }
      } else if (on + unknown === need) {
        for (let s = 0; s < 4; s++) {
          const e = cellEdge[c * 4 + s];
          if (e >= 0 && edge[e] === UNKNOWN && !setOn(e)) return false;
        }
      }
    }
    return true;
  }

  function undo(to: number) {
    while (trail.length > to) {
      const old = trail.pop()!, idx = trail.pop()!, kind = trail.pop()!;
      if (kind === 0) edge[idx] = old;
      else if (kind === 1) partner[idx] = old;
      else onCount = old;
    }
    queue.length = 0;
  }

  // Load the known tiles
  for (let i = 0; i < N; i++) {
    const ch = input[Math.floor(i / W)][i % W];
    const opens = OPENS[ch];
    if (!opens) { queue.push(i); continue; }
    for (let s = 0; s < 4; s++) {
      const e = cellEdge[i * 4 + s];
      if (opens.includes(s)) {
        if (e < 0 || !setOn(e)) return null;
      } else if (e >= 0 && !setOff(e)) return null;
    }
  }
  if (!propagate()) return null;

  // Pick an unknown edge at a path end, preferring the most constrained cell
  function pickEdge(): number {
    let best = -1, bestScore = 99;
    for (let c = 0; c < N; c++) {
      if (wall[c]) continue;
      let unknown = 0, firstUnknown = -1;
      for (let s = 0; s < 4; s++) {
        const e = cellEdge[c * 4 + s];
        if (e >= 0 && edge[e] === UNKNOWN) { unknown++; if (firstUnknown < 0) firstUnknown = e; }
      }
      if (unknown === 0) continue;
      const score = unknown + (degree(c) === 1 ? 0 : 10);
      if (score < bestScore) { bestScore = score; best = firstUnknown; if (score <= 2) break; }
    }
    return best;
  }

  // A single loop needs every trace cell reachable through edges that are not OFF.
  // If the board has split in two, this branch is dead no matter what comes next.
  const visited = new Int32Array(N);
  let visitMark = 0;
  const bfs = new Int32Array(N);
  let firstTrace = -1;
  for (let i = 0; i < N; i++) if (!wall[i]) { firstTrace = i; break; }
  // Also rejects bridges: a loop must cross every cut at least twice, so an edge
  // that is the only link between two parts of the board makes the branch dead.
  // Iterative Tarjan: low[c] < order[c] for every non-root cell, else (parent edge) is a bridge.
  const order = new Int32Array(N);
  const low = new Int32Array(N);
  const parentEdge = new Int32Array(N);
  const sideIter = new Int8Array(N);
  function connected(): boolean {
    visitMark++;
    let counter = 0, sp = 0;
    bfs[sp++] = firstTrace;
    visited[firstTrace] = visitMark;
    order[firstTrace] = low[firstTrace] = counter++;
    parentEdge[firstTrace] = -1;
    sideIter[firstTrace] = 0;
    while (sp > 0) {
      const c = bfs[sp - 1];
      if (sideIter[c] < 4) {
        const e = cellEdge[c * 4 + sideIter[c]++];
        if (e < 0 || edge[e] === OFF || e === parentEdge[c]) continue;
        const o = edgeCells[e * 2] === c ? edgeCells[e * 2 + 1] : edgeCells[e * 2];
        if (wall[o]) continue;
        if (visited[o] === visitMark) {
          if (order[o] < low[c]) low[c] = order[o];
        } else {
          visited[o] = visitMark;
          order[o] = low[o] = counter++;
          parentEdge[o] = e;
          sideIter[o] = 0;
          bfs[sp++] = o;
        }
      } else {
        sp--;
        if (sp > 0) {
          const p = bfs[sp - 1];
          if (low[c] > order[p]) return false; // bridge
          if (low[c] < low[p]) low[p] = low[c];
        }
      }
    }
    return counter === traceCells;
  }

  function search(): boolean {
    if (!connected()) return false;
    const e = pickEdge();
    if (e < 0) return onCount === traceCells;
    const mark = trail.length;
    if (setOn(e) && propagate() && search()) return true;
    undo(mark);
    if (setOff(e) && propagate() && search()) return true;
    undo(mark);
    return false;
  }

  if (!search()) return null;

  // Turn edges back into tiles
  const out = input.map((row) => [...row]);
  for (let i = 0; i < N; i++) {
    if (wall[i]) continue;
    const sides: number[] = [];
    for (let s = 0; s < 4; s++) {
      const e = cellEdge[i * 4 + s];
      if (e >= 0 && edge[e] === ON) sides.push(s);
    }
    out[Math.floor(i / W)][i % W] = SHAPE[sides.join(",")];
  }
  return out;
}
