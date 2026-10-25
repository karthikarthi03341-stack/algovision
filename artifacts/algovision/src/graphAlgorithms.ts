export type GraphEdge = {
  from: string;
  to: string;
  weight?: number;
};

export type GraphDefinition = {
  nodes: string[];
  edges: GraphEdge[];
};

export type GraphFrame = {
  current: string | null;
  visited: string[];
  activeEdge: [string, string] | null;
  frontier: string[];
  traversalOrder: string[];
  distances: Record<string, number | null>;
  predecessors: Record<string, string | null>;
  shortestPath: string[];
  line: number;
  operation: string;
  explanation: string;
  done: boolean;
};

function buildAdjacency(graph: GraphDefinition, weighted = false) {
  const known = new Set(graph.nodes);
  if (known.size !== graph.nodes.length) throw new Error("Graph node labels must be unique.");
  const adjacency = new Map<string, Array<{ node: string; weight: number }>>();
  for (const node of graph.nodes) adjacency.set(node, []);
  for (const edge of graph.edges) {
    if (!known.has(edge.from) || !known.has(edge.to)) {
      throw new Error(`Edge ${edge.from}–${edge.to} refers to an unknown node.`);
    }
    const weight = edge.weight ?? 1;
    if (!Number.isFinite(weight)) throw new Error("Edge weights must be finite numbers.");
    if (weighted && weight < 0) throw new Error("Dijkstra requires non-negative edge weights.");
    adjacency.get(edge.from)!.push({ node: edge.to, weight });
    adjacency.get(edge.to)!.push({ node: edge.from, weight });
  }
  return adjacency;
}

function createRecorder(graph: GraphDefinition) {
  const frames: GraphFrame[] = [];
  const visited: string[] = [];
  const traversalOrder: string[] = [];
  const distances = Object.fromEntries(graph.nodes.map((node) => [node, null])) as Record<string, number | null>;
  const predecessors = Object.fromEntries(graph.nodes.map((node) => [node, null])) as Record<string, string | null>;
  let current: string | null = null;
  let activeEdge: [string, string] | null = null;
  let frontier: string[] = [];
  let shortestPath: string[] = [];
  const record = (line: number, operation: string, explanation: string, done = false) => {
    frames.push({
      current,
      visited: [...visited],
      activeEdge: activeEdge ? [...activeEdge] as [string, string] : null,
      frontier: [...frontier],
      traversalOrder: [...traversalOrder],
      distances: { ...distances },
      predecessors: { ...predecessors },
      shortestPath: [...shortestPath],
      line,
      operation,
      explanation,
      done,
    });
  };
  return {
    frames,
    visited,
    traversalOrder,
    distances,
    predecessors,
    get current() { return current; },
    set current(value: string | null) { current = value; },
    get activeEdge() { return activeEdge; },
    set activeEdge(value: [string, string] | null) { activeEdge = value; },
    get frontier() { return frontier; },
    set frontier(value: string[]) { frontier = value; },
    get shortestPath() { return shortestPath; },
    set shortestPath(value: string[]) { shortestPath = value; },
    record,
  };
}

function validateStart(graph: GraphDefinition, start: string) {
  if (!graph.nodes.includes(start)) throw new Error(`Starting node "${start}" is not in the graph.`);
}

export function buildBfsTrace(graph: GraphDefinition, start: string): GraphFrame[] {
  const adjacency = buildAdjacency(graph);
  validateStart(graph, start);
  const state = createRecorder(graph);
  const queue = [start];
  const discovered = new Set([start]);
  state.frontier = [...queue];
  state.record(0, "Initialize queue", `Add starting node ${start} to the queue.`);
  while (queue.length) {
    const node = queue.shift()!;
    state.frontier = [...queue];
    state.current = node;
    state.visited.push(node);
    state.traversalOrder.push(node);
    state.record(2, "Visit next node", `Remove ${node} from the front of the queue and visit it.`);
    for (const neighbor of adjacency.get(node)!) {
      if (discovered.has(neighbor.node)) continue;
      state.activeEdge = [node, neighbor.node];
      state.record(3, "Inspect neighbor", `Follow the edge from ${node} to undiscovered node ${neighbor.node}.`);
      discovered.add(neighbor.node);
      queue.push(neighbor.node);
      state.frontier = [...queue];
      state.record(4, "Enqueue neighbor", `Add ${neighbor.node} to the back of the queue.`);
    }
  }
  state.current = null;
  state.activeEdge = null;
  state.frontier = [];
  state.record(0, "Traversal complete", `Breadth-first traversal visited ${state.traversalOrder.length} reachable node${state.traversalOrder.length === 1 ? "" : "s"}.`, true);
  return state.frames;
}

export function buildDfsTrace(graph: GraphDefinition, start: string): GraphFrame[] {
  const adjacency = buildAdjacency(graph);
  validateStart(graph, start);
  const state = createRecorder(graph);
  const discovered = new Set<string>();
  const stack: string[] = [];
  state.record(0, "Initialize traversal", `Begin depth-first traversal at ${start}.`);
  const visit = (node: string) => {
    discovered.add(node);
    stack.push(node);
    state.frontier = [...stack];
    state.current = node;
    state.visited.push(node);
    state.traversalOrder.push(node);
    state.record(2, "Visit node", `Visit ${node} and explore as far as possible before backtracking.`);
    for (const neighbor of adjacency.get(node)!) {
      if (discovered.has(neighbor.node)) continue;
      state.activeEdge = [node, neighbor.node];
      state.record(3, "Follow edge", `From ${node}, continue deeper to ${neighbor.node}.`);
      visit(neighbor.node);
      state.activeEdge = [node, neighbor.node];
      state.current = node;
      state.record(4, "Backtrack", `Return to ${node} after exploring ${neighbor.node}.`);
    }
    stack.pop();
    state.frontier = [...stack];
  };
  visit(start);
  state.current = null;
  state.activeEdge = null;
  state.frontier = [];
  state.record(0, "Traversal complete", `Depth-first traversal visited ${state.traversalOrder.length} reachable node${state.traversalOrder.length === 1 ? "" : "s"}.`, true);
  return state.frames;
}

export function buildDijkstraTrace(
  graph: GraphDefinition,
  start: string,
  destination?: string,
): GraphFrame[] {
  const adjacency = buildAdjacency(graph, true);
  validateStart(graph, start);
  if (destination && !graph.nodes.includes(destination)) {
    throw new Error(`Destination node "${destination}" is not in the graph.`);
  }
  const state = createRecorder(graph);
  const distances = new Map(graph.nodes.map((node) => [node, Number.POSITIVE_INFINITY]));
  const unvisited = new Set(graph.nodes);
  distances.set(start, 0);
  state.distances[start] = 0;
  state.frontier = [start];
  state.record(0, "Initialize distances", `Set distance to ${start} as 0 and all other distances as infinity.`);

  while (unvisited.size > 0) {
    let nearest: string | null = null;
    for (const node of graph.nodes) {
      if (!unvisited.has(node)) continue;
      if (nearest === null || distances.get(node)! < distances.get(nearest)!) nearest = node;
    }
    if (nearest === null || !Number.isFinite(distances.get(nearest)!)) break;

    state.current = nearest;
    unvisited.delete(nearest);
    state.visited.push(nearest);
    state.frontier = graph.nodes.filter((node) => unvisited.has(node));
    state.record(2, "Choose nearest node", `Choose ${nearest}, the unvisited node with the smallest tentative distance (${distances.get(nearest)}).`);
    if (destination === nearest) break;

    for (const neighbor of adjacency.get(nearest)!) {
      if (!unvisited.has(neighbor.node)) continue;
      state.activeEdge = [nearest, neighbor.node];
      const proposed = distances.get(nearest)! + neighbor.weight;
      state.record(3, "Inspect weighted edge", `Check whether the route through ${nearest} improves the distance to ${neighbor.node}.`);
      if (proposed < distances.get(neighbor.node)!) {
        distances.set(neighbor.node, proposed);
        state.distances[neighbor.node] = proposed;
        state.predecessors[neighbor.node] = nearest;
        state.record(4, "Update distance", `Set distance to ${neighbor.node} to ${proposed}; its predecessor is ${nearest}.`);
      }
    }
  }

  if (destination && Number.isFinite(distances.get(destination)!)) {
    const reversed: string[] = [];
    let cursor: string | null = destination;
    while (cursor !== null) {
      reversed.push(cursor);
      cursor = state.predecessors[cursor];
    }
    state.shortestPath = reversed.reverse();
  }
  state.current = destination ?? null;
  state.activeEdge = null;
  state.frontier = graph.nodes.filter((node) => unvisited.has(node));
  const reachable = destination ? Number.isFinite(distances.get(destination)!) : true;
  state.record(
    0,
    destination ? (reachable ? "Shortest path found" : "Destination unreachable") : "Distances complete",
    destination
      ? reachable
        ? `The shortest route from ${start} to ${destination} has total weight ${distances.get(destination)}.`
        : `There is no path from ${start} to ${destination}.`
      : `Computed shortest distances from ${start} to each reachable node.`,
    true,
  );
  return state.frames;
}
