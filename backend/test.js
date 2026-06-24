const assert = require('assert');
const { processEdges } = require('./utils/treeBuilder');

const USER_ID = 'divyamaggarwal_25122005';
const EMAIL_ID = 'divyam0413.be23@chitkara.edu.in';
const COLLEGE_ROLL = '2310990413';

function runTests() {
  console.log('Running backend tests...');

  // Test Case 1: Simple Valid Tree
  {
    const input = ["A->B", "A->C", "B->D"];
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    assert.strictEqual(res.user_id, USER_ID);
    assert.strictEqual(res.summary.total_trees, 1);
    assert.strictEqual(res.summary.total_cycles, 0);
    assert.strictEqual(res.summary.largest_tree_root, 'A');
    
    assert.strictEqual(res.hierarchies.length, 1);
    const h = res.hierarchies[0];
    assert.strictEqual(h.root, 'A');
    assert.strictEqual(h.depth, 3);
    assert.strictEqual(h.has_cycle, false);
    
    // Check tree structure
    assert.deepStrictEqual(h.tree, {
      A: {
        B: { D: {} },
        C: {}
      }
    });
    
    assert.strictEqual(res.invalid_entries.length, 0);
    assert.strictEqual(res.duplicate_edges.length, 0);
    console.log('✅ Test Case 1 Passed: Simple Valid Tree');
  }

  // Test Case 2: Pure Cycle Detection
  {
    const input = ["A->B", "B->C", "C->A"];
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    assert.strictEqual(res.summary.total_trees, 0);
    assert.strictEqual(res.summary.total_cycles, 1);
    assert.strictEqual(res.summary.largest_tree_root, null);
    
    assert.strictEqual(res.hierarchies.length, 1);
    const h = res.hierarchies[0];
    assert.strictEqual(h.root, 'A'); // Lexicographically smallest
    assert.strictEqual(h.has_cycle, true);
    assert.deepStrictEqual(h.tree, {});
    assert.strictEqual(h.depth, undefined);
    
    console.log('✅ Test Case 2 Passed: Pure Cycle Detection');
  }

  // Test Case 3: Invalid Formats
  {
    const input = ["hello", "1->2", "AB->C", "A-B", "A->", "A->A", " B->C "]; // " B->C " should trim and be valid!
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    assert.deepStrictEqual(res.invalid_entries, ["hello", "1->2", "AB->C", "A-B", "A->", "A->A"]);
    assert.strictEqual(res.summary.total_trees, 1);
    assert.strictEqual(res.hierarchies[0].root, 'B');
    console.log('✅ Test Case 3 Passed: Invalid Formats');
  }

  // Test Case 4: Duplicate Edges
  {
    const input = ["A->B", "A->B", "A->C", "A->B"];
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    assert.deepStrictEqual(res.duplicate_edges, ["A->B"]);
    assert.strictEqual(res.summary.total_trees, 1);
    assert.strictEqual(res.hierarchies[0].depth, 2);
    console.log('✅ Test Case 4 Passed: Duplicate Edges');
  }

  // Test Case 5: Multi-parent Case (Discarding later)
  {
    const input = ["A->C", "B->C"]; // C has two parents: A, B. B->C is discarded.
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    // active edges: A->C
    // components: A->C (tree), B (isolated tree of size 1? Wait, B has no active edges, so is B in the node set? 
    // Wait, B was parent of discarded edge. Does B appear in any other active edges? No!
    // Since B is not in any active edges, it's not collected in the node set.
    // So the component contains only A and C.
    assert.strictEqual(res.summary.total_trees, 1);
    assert.strictEqual(res.hierarchies.length, 1);
    assert.strictEqual(res.hierarchies[0].root, 'A');
    assert.deepStrictEqual(res.hierarchies[0].tree, { A: { C: {} } });
    console.log('✅ Test Case 5 Passed: Multi-parent Discarding');
  }

  // Test Case 6: Multiple Components (Tree and Cycle)
  {
    const input = ["A->B", "C->D", "D->E", "E->C"];
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    assert.strictEqual(res.summary.total_trees, 1);
    assert.strictEqual(res.summary.total_cycles, 1);
    assert.strictEqual(res.summary.largest_tree_root, 'A');
    
    assert.strictEqual(res.hierarchies.length, 2);
    
    // Sort ordering: A (tree) then C (cycle)
    assert.strictEqual(res.hierarchies[0].root, 'A');
    assert.strictEqual(res.hierarchies[0].has_cycle, false);
    
    assert.strictEqual(res.hierarchies[1].root, 'C'); // Lexicographically smallest of C, D, E
    assert.strictEqual(res.hierarchies[1].has_cycle, true);
    
    console.log('✅ Test Case 6 Passed: Multiple Components (Tree and Cycle)');
  }

  // Test Case 7: Largest Tree Tie-breaker (Lexicographically smaller root wins)
  {
    const input = ["X->Y", "B->C"]; // Both depth 2. Roots: B and X.
    const res = processEdges(input, USER_ID, EMAIL_ID, COLLEGE_ROLL);
    
    assert.strictEqual(res.summary.total_trees, 2);
    assert.strictEqual(res.summary.largest_tree_root, 'B'); // B < X
    console.log('✅ Test Case 7 Passed: Tie-breaker Lexicographical Root');
  }

  console.log('🎉 All backend tests passed successfully!');
}

runTests();
