import { describe, expect, it } from "vitest";
import {
  buildSearchTrace,
  buildSortTrace,
  isSorted,
  type SearchId,
  type SortId,
} from "./algorithms";
import {
  buildBfsTrace,
  buildDfsTrace,
  buildDijkstraTrace,
  type GraphDefinition,
} from "./graphAlgorithms";
import {
  createBST,
  deleteBST,
  insertBST,
  searchBST,
  traverseBST,
} from "./dataStructures";

const sortingAlgorithms: SortId[] = [
  "bubble",
  "selection",
  "insertion",
  "merge",
  "quick",
  "heap",
];

const fixtures = [
  [],
  [4],
  [1, 2, 3, 4],
  [5, 4, 3, 2, 1],
  [3, -1, 0, 3, -8, 2],
  [0, 0, -2, 9, -2],
];

describe("sorting traces", () => {
  for (const algorithm of sortingAlgorithms) {
    describe(algorithm, () => {
      it.each(fixtures.map((input) => [input] as const))("sorts %j ascending without mutating its input", (input) => {
        const original = [...input];
        const frames = buildSortTrace(input, algorithm, "asc");
        const final = frames.at(-1);

        expect(final?.array).toEqual([...input].sort((a, b) => a - b));
        expect(final?.done).toBe(true);
        expect(final?.sorted).toEqual(input.map((_, index) => index));
        expect(input).toEqual(original);
      });

      it.each(fixtures.map((input) => [input] as const))("sorts %j descending", (input) => {
        const frames = buildSortTrace(input, algorithm, "desc");
        expect(frames.at(-1)?.array).toEqual([...input].sort((a, b) => b - a));
        expect(frames.at(-1)?.done).toBe(true);
      });

      it("records immutable snapshots and nondecreasing counters", () => {
        const frames = buildSortTrace([5, 1, 4, 2], algorithm, "asc");
        expect(frames.length).toBeGreaterThan(1);
        expect(frames[0].array).toEqual([5, 1, 4, 2]);
        expect(frames.every((frame) => frame.array.length === 4)).toBe(true);
        for (let index = 1; index < frames.length; index += 1) {
          expect(frames[index].comparisons).toBeGreaterThanOrEqual(frames[index - 1].comparisons);
          expect(frames[index].moves).toBeGreaterThanOrEqual(frames[index - 1].moves);
        }
      });
    });
  }

  it("reports sorted arrays accurately for either order", () => {
    expect(isSorted([-2, 0, 2], "asc")).toBe(true);
    expect(isSorted([2, 0, -2], "desc")).toBe(true);
    expect(isSorted([2, 0, -2], "asc")).toBe(false);
  });
});

describe("search traces", () => {
  for (const algorithm of ["linear", "binary"] as SearchId[]) {
    it(`${algorithm} search finds targets at either end`, () => {
      const input = algorithm === "binary" ? [-8, -1, 0, 5, 9] : [9, 0, -8, 5, -1];
      expect(buildSearchTrace(input, input[0], algorithm).at(-1)?.foundIndex).toBe(
        input.indexOf(input[0]),
      );
      expect(buildSearchTrace(input, input.at(-1)!, algorithm).at(-1)?.foundIndex).toBe(
        input.indexOf(input.at(-1)!),
      );
    });

    it(`${algorithm} search reports missing and empty inputs`, () => {
      const missing = buildSearchTrace([1, 2, 3], 8, algorithm);
      expect(missing.at(-1)?.done).toBe(true);
      expect(missing.at(-1)?.foundIndex).toBeNull();
      expect(buildSearchTrace([], 2, algorithm).at(-1)?.done).toBe(true);
    });
  }

  it("binary search returns the first duplicate occurrence", () => {
    expect(buildSearchTrace([-2, 1, 1, 1, 6], 1, "binary").at(-1)?.foundIndex).toBe(1);
  });
});

describe("graph algorithm traces", () => {
  const graph: GraphDefinition = {
    nodes: ["A", "B", "C", "D", "E"],
    edges: [
      { from: "A", to: "B", weight: 4 },
      { from: "A", to: "C", weight: 1 },
      { from: "C", to: "B", weight: 2 },
      { from: "B", to: "D", weight: 1 },
      { from: "C", to: "D", weight: 5 },
    ],
  };

  it("records a breadth-first traversal in queue order", () => {
    expect(buildBfsTrace(graph, "A").at(-1)?.traversalOrder).toEqual(["A", "B", "C", "D"]);
    expect(buildBfsTrace(graph, "A").at(-1)?.done).toBe(true);
  });

  it("records a depth-first traversal and backtracking", () => {
    const trace = buildDfsTrace(graph, "A");
    expect(trace.at(-1)?.traversalOrder).toEqual(["A", "B", "C", "D"]);
    expect(trace.some((frame) => frame.operation === "Backtrack")).toBe(true);
  });

  it("finds a weighted shortest path and predecessor chain", () => {
    const result = buildDijkstraTrace(graph, "A", "D").at(-1);
    expect(result?.distances.D).toBe(4);
    expect(result?.shortestPath).toEqual(["A", "C", "B", "D"]);
  });

  it("handles unreachable nodes and rejects negative weights", () => {
    const withIsolated: GraphDefinition = { ...graph, nodes: [...graph.nodes, "Z"] };
    expect(buildDijkstraTrace(withIsolated, "A", "Z").at(-1)?.distances.Z).toBeNull();
    expect(() => buildDijkstraTrace({
      nodes: ["A", "B"],
      edges: [{ from: "A", to: "B", weight: -1 }],
    }, "A", "B")).toThrow(/non-negative/);
  });
});

describe("binary search tree operations", () => {
  it("inserts values, ignores duplicates, and searches by ordering", () => {
    let root = createBST([8, 3, 10, 1, 6, 14, 4, 7, 13]);
    expect(root).not.toBeNull();
    const duplicate = insertBST(root, 6);
    root = duplicate.root;
    expect(duplicate.inserted).toBe(false);
    expect(searchBST(root, 7)?.value).toBe(7);
    expect(searchBST(root, 12)).toBeNull();
  });

  it("returns all three traversals in their defined order", () => {
    const root = createBST([8, 3, 10, 1, 6]);
    expect(traverseBST(root, "inorder")).toEqual([1, 3, 6, 8, 10]);
    expect(traverseBST(root, "preorder")).toEqual([8, 3, 1, 6, 10]);
    expect(traverseBST(root, "postorder")).toEqual([1, 6, 3, 10, 8]);
  });

  it("deletes leaf, one-child, two-child, and missing values", () => {
    let root = createBST([8, 3, 10, 1, 6, 14, 4, 7, 13]);
    let result = deleteBST(root, 1);
    root = result.root;
    expect(result.deleted).toBe(true);
    result = deleteBST(root, 14);
    root = result.root;
    expect(result.deleted).toBe(true);
    result = deleteBST(root, 3);
    root = result.root;
    expect(result.deleted).toBe(true);
    expect(traverseBST(root, "inorder")).toEqual([4, 6, 7, 8, 10, 13]);
    result = deleteBST(root, 55);
    expect(result.deleted).toBe(false);
    expect(traverseBST(result.root, "inorder")).toEqual([4, 6, 7, 8, 10, 13]);
  });
});
