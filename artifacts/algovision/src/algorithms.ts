export type SortId =
  | "bubble"
  | "selection"
  | "insertion"
  | "merge"
  | "quick"
  | "heap";

export type SortFrame = {
  array: number[];
  compared: number[];
  active: number[];
  swapped: number[];
  sorted: number[];
  pivot: number | null;
  line: number;
  operation: string;
  explanation: string;
  comparisons: number;
  moves: number;
  done: boolean;
};

export type SearchId = "linear" | "binary";

export type SearchFrame = {
  array: number[];
  current: number | null;
  low: number;
  high: number;
  mid: number | null;
  visited: number[];
  eliminated: number[];
  foundIndex: number | null;
  comparisons: number;
  line: number;
  operation: string;
  explanation: string;
  done: boolean;
};

type Order = "asc" | "desc";

const compareForOrder = (left: number, right: number, order: Order) =>
  order === "asc" ? left <= right : left >= right;

/**
 * Creates a deterministic trace. Frame 0 is the untouched input, and each
 * following frame represents one comparison, write, or swap operation.
 * `moves` counts writes to the array; a swap counts as two writes.
 */
export function buildSortTrace(
  input: number[],
  algorithm: SortId,
  order: Order = "asc",
): SortFrame[] {
  const array = [...input];
  let comparisons = 0;
  let moves = 0;
  let sorted = new Set<number>();
  let compared: number[] = [];
  let active: number[] = [];
  let swapped: number[] = [];
  let pivot: number | null = null;
  const frames: SortFrame[] = [];

  const record = (
    line: number,
    operation: string,
    explanation: string,
    done = false,
  ) => {
    frames.push({
      array: [...array],
      compared: [...compared],
      active: [...active],
      swapped: [...swapped],
      sorted: [...sorted].sort((a, b) => a - b),
      pivot,
      line,
      operation,
      explanation,
      comparisons,
      moves,
      done,
    });
  };
  const setFocus = (indices: number[], swapIndices: number[] = []) => {
    active = [...indices];
    compared = [...indices];
    swapped = [...swapIndices];
    pivot = null;
  };
  const compare = (left: number, right: number) => {
    comparisons += 1;
    return compareForOrder(array[left], array[right], order);
  };
  const swap = (left: number, right: number) => {
    if (left === right) return;
    [array[left], array[right]] = [array[right], array[left]];
    moves += 2;
  };
  const finish = (operation: string, explanation: string) => {
    sorted = new Set(array.map((_, index) => index));
    setFocus([]);
    record(0, operation, explanation, true);
  };

  record(0, "Ready", `Start with ${input.length} values in ${order === "asc" ? "ascending" : "descending"} order.`);
  if (input.length < 2) {
    finish("Already sorted", "An array with fewer than two values is already in order.");
    return frames;
  }

  if (algorithm === "bubble") {
    for (let end = array.length - 1; end > 0; end -= 1) {
      let changed = false;
      for (let index = 0; index < end; index += 1) {
        setFocus([index, index + 1]);
        const inOrder = compare(index, index + 1);
        record(2, "Compare neighbors", `Compare ${array[index]} and ${array[index + 1]}.`);
        if (!inOrder) {
          swap(index, index + 1);
          changed = true;
          setFocus([index, index + 1], [index, index + 1]);
          record(3, "Swap neighbors", `Move ${array[index]} ahead of ${array[index + 1]} to maintain ${order === "asc" ? "ascending" : "descending"} order.`);
        }
      }
      sorted.add(end);
      if (!changed) {
        for (let index = 0; index < end; index += 1) sorted.add(index);
        break;
      }
    }
    sorted.add(0);
  } else if (algorithm === "selection") {
    for (let start = 0; start < array.length - 1; start += 1) {
      let best = start;
      for (let index = start + 1; index < array.length; index += 1) {
        setFocus([best, index]);
        active = [best, index];
        const bestBeforeIndex = compare(best, index);
        record(2, "Find next value", `Compare candidate ${array[best]} with ${array[index]}.`);
        if (!bestBeforeIndex) {
          best = index;
          setFocus([best]);
          record(3, "Update candidate", `${array[best]} is the next value for ${order === "asc" ? "ascending" : "descending"} order.`);
        }
      }
      if (best !== start) {
        swap(start, best);
        setFocus([start, best], [start, best]);
        record(4, "Place selected value", `Place ${array[start]} at its final position.`);
      } else {
        setFocus([start]);
        record(4, "Keep selected value", `${array[start]} is already in its final position.`);
      }
      sorted.add(start);
    }
    sorted.add(array.length - 1);
  } else if (algorithm === "insertion") {
    sorted.add(0);
    for (let index = 1; index < array.length; index += 1) {
      const key = array[index];
      let cursor = index - 1;
      setFocus([index]);
      record(2, "Select key", `Hold ${key} as the key and inspect the sorted portion to its left.`);
      while (cursor >= 0) {
        comparisons += 1;
        setFocus([cursor, cursor + 1]);
        record(3, "Compare key", `Compare ${array[cursor]} with key ${key}.`);
        if (compareForOrder(array[cursor], key, order)) break;
        array[cursor + 1] = array[cursor];
        moves += 1;
        setFocus([cursor, cursor + 1], [cursor + 1]);
        record(4, "Shift value", `Shift ${array[cursor + 1]} one place to the right.`);
        cursor -= 1;
      }
      array[cursor + 1] = key;
      moves += 1;
      setFocus([cursor + 1]);
      record(5, "Insert key", `Insert ${key} at index ${cursor + 1}.`);
      sorted = new Set(Array.from({ length: index + 1 }, (_, i) => i));
    }
  } else if (algorithm === "merge") {
    const merge = (left: number, middle: number, right: number) => {
      const leftValues = array.slice(left, middle + 1);
      const rightValues = array.slice(middle + 1, right + 1);
      let i = 0;
      let j = 0;
      let out = left;
      while (i < leftValues.length && j < rightValues.length) {
        comparisons += 1;
        setFocus([left + i, middle + 1 + j]);
        record(4, "Compare split values", `Compare ${leftValues[i]} and ${rightValues[j]} before merging.`);
        const takeLeft = order === "asc"
          ? leftValues[i] <= rightValues[j]
          : leftValues[i] >= rightValues[j];
        array[out] = takeLeft ? leftValues[i++] : rightValues[j++];
        moves += 1;
        setFocus([out], [out]);
        record(5, "Write merged value", `Write ${array[out]} into index ${out}.`);
        out += 1;
      }
      while (i < leftValues.length) {
        array[out] = leftValues[i++];
        moves += 1;
        setFocus([out], [out]);
        record(5, "Copy remaining value", `Write ${array[out]} into index ${out}.`);
        out += 1;
      }
      while (j < rightValues.length) {
        array[out] = rightValues[j++];
        moves += 1;
        setFocus([out], [out]);
        record(5, "Copy remaining value", `Write ${array[out]} into index ${out}.`);
        out += 1;
      }
    };
    const split = (left: number, right: number) => {
      if (left >= right) return;
      const middle = Math.floor((left + right) / 2);
      setFocus(Array.from({ length: right - left + 1 }, (_, i) => left + i));
      record(2, "Split range", `Split indices ${left}–${right} into smaller ranges.`);
      split(left, middle);
      split(middle + 1, right);
      merge(left, middle, right);
    };
    split(0, array.length - 1);
  } else if (algorithm === "quick") {
    const partition = (left: number, right: number) => {
      const pivotValue = array[right];
      pivot = right;
      let boundary = left;
      for (let scan = left; scan < right; scan += 1) {
        comparisons += 1;
        pivot = right;
        setFocus([scan, right]);
        pivot = right;
        record(2, "Compare with pivot", `Compare ${array[scan]} with pivot ${pivotValue}.`);
        const beforePivot = order === "asc"
          ? array[scan] <= pivotValue
          : array[scan] >= pivotValue;
        if (beforePivot) {
          swap(boundary, scan);
          if (boundary !== scan) {
            setFocus([boundary, scan], [boundary, scan]);
            pivot = right;
            record(3, "Partition value", `Move ${array[boundary]} into the pivot's partition.`);
          }
          boundary += 1;
        }
      }
      swap(boundary, right);
      setFocus([boundary, right], boundary === right ? [] : [boundary, right]);
      pivot = boundary;
      record(4, "Place pivot", `Place pivot ${array[boundary]} between its partitions.`);
      return boundary;
    };
    const sort = (left: number, right: number) => {
      if (left >= right) {
        if (left === right) sorted.add(left);
        return;
      }
      const pivotIndex = partition(left, right);
      sorted.add(pivotIndex);
      sort(left, pivotIndex - 1);
      sort(pivotIndex + 1, right);
    };
    sort(0, array.length - 1);
  } else {
    // Heap sort: build a max-heap for ascending order, min-heap for descending.
    const shouldRise = (parent: number, child: number) =>
      order === "asc" ? array[parent] < array[child] : array[parent] > array[child];
    const siftDown = (root: number, end: number) => {
      let parent = root;
      while (parent * 2 + 1 <= end) {
        let child = parent * 2 + 1;
        if (child + 1 <= end) {
          comparisons += 1;
          setFocus([child, child + 1]);
          record(2, "Compare heap children", `Compare child values ${array[child]} and ${array[child + 1]}.`);
          if (shouldRise(child, child + 1)) child += 1;
        }
        comparisons += 1;
        setFocus([parent, child]);
        record(3, "Compare parent and child", `Compare parent ${array[parent]} with child ${array[child]}.`);
        if (!shouldRise(parent, child)) break;
        swap(parent, child);
        setFocus([parent, child], [parent, child]);
        record(4, "Restore heap", `Move ${array[parent]} down so ${array[child]} rises in the heap.`);
        parent = child;
      }
    };
    for (let parent = Math.floor(array.length / 2) - 1; parent >= 0; parent -= 1) {
      siftDown(parent, array.length - 1);
    }
    for (let end = array.length - 1; end > 0; end -= 1) {
      swap(0, end);
      setFocus([0, end], [0, end]);
      record(5, "Move heap root", `Move ${array[end]} into its final position.`);
      sorted.add(end);
      siftDown(0, end - 1);
    }
    sorted.add(0);
  }

  finish("Complete", `The array is now sorted in ${order === "asc" ? "ascending" : "descending"} order.`);
  return frames;
}

export function buildSearchTrace(
  input: number[],
  target: number,
  algorithm: SearchId,
): SearchFrame[] {
  const array = [...input];
  const frames: SearchFrame[] = [];
  let comparisons = 0;
  let visited: number[] = [];
  let eliminated: number[] = [];
  let candidate: number | null = null;
  let low = 0;
  let high = array.length - 1;

  const record = (
    current: number | null,
    mid: number | null,
    line: number,
    operation: string,
    explanation: string,
    done = false,
  ) => frames.push({
    array: [...array],
    current,
    low,
    high,
    mid,
    visited: [...visited],
    eliminated: [...eliminated],
    foundIndex: candidate,
    comparisons,
    line,
    operation,
    explanation,
    done,
  });

  record(null, null, 0, "Ready", `Search for ${target} using ${algorithm === "linear" ? "linear" : "binary"} search.`);
  if (array.length === 0) {
    record(null, null, 0, "Empty input", "Add at least one value before searching.", true);
    return frames;
  }
  if (algorithm === "linear") {
    for (let index = 0; index < array.length; index += 1) {
      comparisons += 1;
      visited = [...visited, index];
      record(index, null, 2, "Inspect value", `Check whether ${array[index]} at index ${index} matches ${target}.`);
      if (array[index] === target) {
        candidate = index;
        record(index, null, 3, "Target found", `Found ${target} at index ${index}.`, true);
        return frames;
      }
      eliminated = [...eliminated, index];
    }
    record(null, null, 4, "Not found", `${target} is not in this array.`, true);
    return frames;
  }

  const discarded = new Set<number>();
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    visited = [...visited, mid];
    record(mid, mid, 2, "Inspect midpoint", `The midpoint is index ${mid}, containing ${array[mid]}.`);
    if (array[mid] === target) {
      candidate = mid;
      record(mid, mid, 3, "Match found", `A match is at index ${mid}; continue left to find the first occurrence.`);
      for (let index = mid + 1; index <= high; index += 1) discarded.add(index);
      high = mid - 1;
      eliminated = [...discarded].sort((a, b) => a - b);
    } else if (array[mid] < target) {
      for (let index = low; index <= mid; index += 1) discarded.add(index);
      low = mid + 1;
      eliminated = [...discarded].sort((a, b) => a - b);
      record(mid, mid, 4, "Discard lower half", `${array[mid]} is below ${target}; continue in the upper half.`);
    } else {
      for (let index = mid; index <= high; index += 1) discarded.add(index);
      high = mid - 1;
      eliminated = [...discarded].sort((a, b) => a - b);
      record(mid, mid, 5, "Discard upper half", `${array[mid]} is above ${target}; continue in the lower half.`);
    }
  }
  record(candidate, null, candidate === null ? 6 : 3,
    candidate === null ? "Not found" : "First occurrence found",
    candidate === null
      ? `${target} is not in this sorted array.`
      : `The first occurrence of ${target} is at index ${candidate}.`,
    true);
  return frames;
}

export function isSorted(values: number[], order: Order = "asc"): boolean {
  return values.every((value, index) => index === 0 || compareForOrder(values[index - 1], value, order));
}
