type Graph = Map<number, number[]>;

interface ShortestPath {
  path: number[];
  distance: number;
}

// Minimal binary min-heap of [priority, node]
class MinHeap {
  private a: [number, number][] = [];

  get size(): number {
    return this.a.length;
  }

  push(item: [number, number]): void {
    const a = this.a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }

  pop(): [number, number] | undefined {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop()!;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

export function graphDijkstra(
  graph: Graph,
  source: number,
  target: number,
  weight = 1,
): ShortestPath | null {
  if (!graph.has(source) || !graph.has(target)) return null;

  const dist = new Map<number, number>([[source, 0]]);
  const prev = new Map<number, number>();
  const done = new Set<number>();
  const heap = new MinHeap();
  heap.push([0, source]);

  while (heap.size > 0) {
    const [d, current] = heap.pop()!;
    if (done.has(current)) continue; // stale heap entry
    done.add(current);
    if (current === target) break;

    for (const neighbour of graph.get(current) ?? []) {
      if (done.has(neighbour)) continue;
      const alt = d + weight;
      if (alt < (dist.get(neighbour) ?? Infinity)) {
        dist.set(neighbour, alt);
        prev.set(neighbour, current);
        heap.push([alt, neighbour]);
      }
    }
  }

  if (!done.has(target)) return null;

  const path = [target];
  let node = target;
  while (prev.has(node)) {
    node = prev.get(node)!;
    path.unshift(node);
  }

  return { path, distance: dist.get(target)! };
}