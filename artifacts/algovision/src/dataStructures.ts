export type BSTNode = {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
};

export function insertBST(
  root: BSTNode | null,
  value: number,
): { root: BSTNode; inserted: boolean } {
  if (!root) return { root: { value, left: null, right: null }, inserted: true };
  if (value === root.value) return { root, inserted: false };
  if (value < root.value) {
    const result = insertBST(root.left, value);
    return { root: { ...root, left: result.root }, inserted: result.inserted };
  }
  const result = insertBST(root.right, value);
  return { root: { ...root, right: result.root }, inserted: result.inserted };
}

export function searchBST(root: BSTNode | null, value: number): BSTNode | null {
  let current = root;
  while (current) {
    if (value === current.value) return current;
    current = value < current.value ? current.left : current.right;
  }
  return null;
}

export function deleteBST(
  root: BSTNode | null,
  value: number,
): { root: BSTNode | null; deleted: boolean } {
  if (!root) return { root: null, deleted: false };
  if (value < root.value) {
    const result = deleteBST(root.left, value);
    return { root: result.deleted ? { ...root, left: result.root } : root, deleted: result.deleted };
  }
  if (value > root.value) {
    const result = deleteBST(root.right, value);
    return { root: result.deleted ? { ...root, right: result.root } : root, deleted: result.deleted };
  }

  if (!root.left) return { root: root.right, deleted: true };
  if (!root.right) return { root: root.left, deleted: true };

  // Replace a two-child node with its inorder successor, then remove that
  // successor from the right subtree while preserving the BST invariant.
  let successor = root.right;
  while (successor.left) successor = successor.left;
  const removal = deleteBST(root.right, successor.value);
  return {
    root: { value: successor.value, left: root.left, right: removal.root },
    deleted: true,
  };
}

export type TraversalOrder = "inorder" | "preorder" | "postorder";

export function traverseBST(root: BSTNode | null, order: TraversalOrder): number[] {
  const result: number[] = [];
  const visit = (node: BSTNode | null) => {
    if (!node) return;
    if (order === "preorder") result.push(node.value);
    visit(node.left);
    if (order === "inorder") result.push(node.value);
    visit(node.right);
    if (order === "postorder") result.push(node.value);
  };
  visit(root);
  return result;
}

export function createBST(values: number[]): BSTNode | null {
  let root: BSTNode | null = null;
  for (const value of values) root = insertBST(root, value).root;
  return root;
}
