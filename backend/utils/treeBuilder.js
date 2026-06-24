/**
 * Tree Builder Utility
 * Implements the core graph logic for the Chitkara Full Stack Challenge.
 */

/**
 * Validates and processes the raw edge list, detects cycles, builds trees, and returns summary data.
 * @param {Array<string>} rawData 
 * @returns {Object} Final API response
 */
function processEdges(rawData, userId, emailId, collegeRollNumber) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const activeEdges = [];
  const seenEdges = new Set();
  const duplicateEdgesSet = new Set();
  const childToParent = new Map();

  // 1. Validation & Filtering
  if (Array.isArray(rawData)) {
    for (const entry of rawData) {
      if (typeof entry !== 'string') {
        invalid_entries.push(String(entry));
        continue;
      }

      const trimmed = entry.trim();

      // Format validation: X->Y where X and Y are single uppercase letters A-Z
      const formatRegex = /^[A-Z]->[A-Z]$/;
      if (!formatRegex.test(trimmed)) {
        invalid_entries.push(trimmed);
        continue;
      }

      const [parent, child] = trimmed.split('->');

      // Loop validation: X->X is invalid
      if (parent === child) {
        invalid_entries.push(trimmed);
        continue;
      }

      const edgeKey = `${parent}->${child}`;

      // Duplicate Edges: Use only first occurrence, record duplicates
      if (seenEdges.has(edgeKey)) {
        if (!duplicateEdgesSet.has(edgeKey)) {
          duplicateEdgesSet.add(edgeKey);
          duplicate_edges.push(edgeKey);
        }
        continue;
      }

      // Multi-parent case: If a child gets multiple parents, use first only
      if (childToParent.has(child)) {
        // Discard later parent edges (do not add to activeEdges)
        continue;
      }

      // Valid and active edge
      childToParent.set(child, parent);
      seenEdges.add(edgeKey);
      activeEdges.push({ parent, child });
    }
  }

  // 2. Identify all unique nodes in active edges
  const nodes = new Set();
  for (const edge of activeEdges) {
    nodes.add(edge.parent);
    nodes.add(edge.child);
  }

  // 3. Build undirected adjacency lists to find connected components
  const undirectedAdj = {};
  for (const node of nodes) {
    undirectedAdj[node] = [];
  }
  for (const edge of activeEdges) {
    undirectedAdj[edge.parent].push(edge.child);
    undirectedAdj[edge.child].push(edge.parent);
  }

  // 4. Find connected components
  const visited = new Set();
  const components = [];

  for (const node of nodes) {
    if (!visited.has(node)) {
      const componentNodes = [];
      const queue = [node];
      visited.add(node);

      while (queue.length > 0) {
        const curr = queue.shift();
        componentNodes.push(curr);

        for (const neighbor of undirectedAdj[curr]) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      components.push(componentNodes);
    }
  }

  // 5. Process each component
  const hierarchies = [];
  let total_trees = 0;
  let total_cycles = 0;
  let deepestTreeDepth = -1;
  let largestTreeRoot = null;

  for (const componentNodes of components) {
    const componentNodesSet = new Set(componentNodes);
    const componentEdges = activeEdges.filter(edge => componentNodesSet.has(edge.parent));

    const N = componentNodes.length;
    const E = componentEdges.length;

    // Cycle detection: Since in-degree <= 1, if E === N, there is a cycle.
    const has_cycle = (E === N);

    if (has_cycle) {
      total_cycles++;
      // Root: Choose lexicographically smallest node in the component
      const root = [...componentNodes].sort()[0];
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      total_trees++;
      // Root: Unique node with in-degree 0 (no parent)
      let root = null;
      for (const node of componentNodes) {
        if (!childToParent.has(node)) {
          root = node;
          break;
        }
      }

      // If no node has in-degree 0 (should not happen in a tree, but as fallback), sort lexicographically
      if (!root) {
        root = [...componentNodes].sort()[0];
      }

      // Build directed adjacency list for this tree
      const directedAdj = {};
      for (const node of componentNodes) {
        directedAdj[node] = [];
      }
      for (const edge of componentEdges) {
        directedAdj[edge.parent].push(edge.child);
      }

      // Recursive tree builder
      const buildTree = (node) => {
        const subtree = {};
        const children = directedAdj[node] || [];
        children.sort(); // Lexicographical sort for children
        for (const child of children) {
          subtree[child] = buildTree(child);
        }
        return subtree;
      };

      const treeObj = {
        [root]: buildTree(root)
      };

      // Recursive depth calculator
      const getDepth = (node) => {
        const children = directedAdj[node] || [];
        if (children.length === 0) {
          return 1;
        }
        let maxChildDepth = 0;
        for (const child of children) {
          maxChildDepth = Math.max(maxChildDepth, getDepth(child));
        }
        return 1 + maxChildDepth;
      };

      const depth = getDepth(root);

      hierarchies.push({
        root,
        tree: treeObj,
        depth,
        has_cycle: false
      });

      // Update largest tree summary
      // Deepest tree wins. Tie breaker: lexicographically smaller root
      if (depth > deepestTreeDepth) {
        deepestTreeDepth = depth;
        largestTreeRoot = root;
      } else if (depth === deepestTreeDepth) {
        if (largestTreeRoot === null || root < largestTreeRoot) {
          largestTreeRoot = root;
        }
      }
    }
  }

  // Sort hierarchies lexicographically by root name
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  return {
    user_id: userId,
    email_id: emailId,
    college_roll_number: collegeRollNumber,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root: largestTreeRoot
    }
  };
}

module.exports = { processEdges };
