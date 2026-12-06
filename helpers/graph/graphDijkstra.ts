type Graph = Map<number, number[]>;

interface ShortestPath {
  path: number[];
  distance: number;
}

export function graphDijkstra(
  graph: Graph,
  source: number,
  target: number,
  weight = 1 
): ShortestPath | null {

  const unvisited = new Set<number>();
  for (const [node, neighbours] of graph) {
    unvisited.add(node);
    neighbours.forEach((n) => unvisited.add(n));
  }
  if (!unvisited.has(source) || !unvisited.has(target)) return null;

  const dist = new Map<number, number>();
  const prev = new Map<number, number>();
  for (const node of unvisited) dist.set(node, Infinity);
  dist.set(source, 0);

  while (unvisited.size > 0) {
    let current: number | undefined;
    for (const node of unvisited) {
      if (current === undefined || dist.get(node)! < dist.get(current)!) {
        current = node;
      }
    }
    if (current === undefined || dist.get(current) === Infinity) break;

    unvisited.delete(current);
    if (current === target) break;

    for (const neighbour of graph.get(current) ?? []) {
      if (!unvisited.has(neighbour)) continue;
      const alt = dist.get(current)! + weight;
      if (alt < dist.get(neighbour)!) {
        dist.set(neighbour, alt);
        prev.set(neighbour, current);
      }
    }
  }

  if (dist.get(target) === Infinity) return null; 

  const path = [target];
  let node = target;
  while (prev.has(node)) {
    node = prev.get(node)!;
    path.unshift(node);
  }

  return { path, distance: dist.get(target)! };
}