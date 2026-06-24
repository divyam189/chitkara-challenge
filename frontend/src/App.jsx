import React, { useState, useEffect } from 'react';

// Hardcoded User Details
const USER_DETAILS = {
  userId: 'divyamaggarwal_25122005',
  emailId: 'divyam0413.be23@chitkara.edu.in',
  rollNumber: '2310990413'
};

// Preset Edge Lists for Testing
const PRESETS = [
  {
    name: '🌳 Simple Tree',
    edges: 'A->B, A->C, B->D'
  },
  {
    name: '🔄 Cycle + Tree',
    edges: 'A->B, B->C, C->A, D->E, E->F'
  },
  {
    name: '⚠️ Duplicates & Multi-parent',
    edges: 'A->B, A->B, C->B, A->D, D->E'
  },
  {
    name: '🌀 Pure Cycle',
    edges: 'A->B, B->C, C->A'
  }
];

// Recursive Component to Render Tree Nodes
function TreeNode({ nodeName, subtree }) {
  const children = Object.keys(subtree || {});
  
  return (
    <div className={`tree-node ${nodeName === undefined ? 'is-root' : ''}`}>
      {nodeName !== undefined && (
        <div className="node-content">
          <span className="node-icon">⚡</span>
          <span className="node-name">{nodeName}</span>
        </div>
      )}
      <div className="node-children">
        {children.map(child => (
          <TreeNode key={child} nodeName={child} subtree={subtree[child]} />
        ))}
      </div>
    </div>
  );
}

// Tree Root Component
function HierarchyTree({ treeData }) {
  const roots = Object.keys(treeData || {});
  if (roots.length === 0) {
    return <div className="empty-placeholder-text">Empty Tree</div>;
  }
  return (
    <div className="tree-node-wrapper">
      {roots.map(root => (
        <TreeNode key={root} nodeName={root} subtree={treeData[root]} />
      ))}
    </div>
  );
}

export default function App() {
  const [inputVal, setInputVal] = useState('A->B, A->C, B->D');
  const [serverUrl, setServerUrl] = useState('http://localhost:5000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  // Initialize server URL from location if hosted together, or default to localhost:5000
  useEffect(() => {
    const currentHost = window.location.origin;
    if (!currentHost.includes('localhost') && !currentHost.includes('127.0.0.1')) {
      // If deployed, assume backend might be on a relative or standard URL
      // But we let the user adjust it in the settings panel.
    }
  }, []);

  const handlePresetClick = (edges) => {
    setInputVal(edges);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResponse(null);

    // 1. Parsing input data
    let dataArray = [];
    const trimmed = inputVal.trim();

    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        dataArray = JSON.parse(trimmed);
      } catch (err) {
        // parsing failed, fallback to normal separator split
      }
    }

    if (!Array.isArray(dataArray) || dataArray.length === 0) {
      // Parse CSV or newlines, remove quotes and leading/trailing whitespace
      dataArray = trimmed
        .split(/[,\n]/)
        .map(item => item.trim().replace(/^["']|["']$/g, '').trim())
        .filter(item => item.length > 0);
    }

    // 2. Fetch from backend
    try {
      const apiEndpoint = `${serverUrl.trim().replace(/\/$/, '')}/bfhl`;
      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data: dataArray })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `Server responded with status ${res.status}`);
      }

      setResponse(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not connect to the backend server. Make sure it is running and CORS is enabled.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header Panel */}
      <header className="header">
        <div className="logo-section">
          <h1>Graph Hierarchy Hub</h1>
          <p>Chitkara Full Stack Engineering Challenge</p>
        </div>
        <div className="profile-card">
          <div className="profile-item">
            <span>Roll Number:</span>
            <strong>{USER_DETAILS.rollNumber}</strong>
          </div>
          <div className="profile-item">
            <span>Email:</span>
            <strong className="profile-badge">{USER_DETAILS.emailId}</strong>
          </div>
          <div className="profile-item">
            <span>User ID:</span>
            <strong>{USER_DETAILS.userId}</strong>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="main-grid">
        {/* Left Control Panel */}
        <section className="glass-card">
          <h2 className="card-title">
            <span>⚙️</span> Input Configuration
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="edges-input">Edge List (format: Parent-&gt;Child)</label>
              <textarea
                id="edges-input"
                className="edge-textarea"
                placeholder="Enter edge list. E.g.,&#10;A->B&#10;A->C&#10;B->D"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
              />
            </div>

            {/* Presets */}
            <div className="form-group">
              <label>Quick Presets</label>
              <div className="preset-container">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="preset-btn"
                    onClick={() => handlePresetClick(preset.edges)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner"></div> Processing...
                </>
              ) : (
                'Generate Hierarchies'
              )}
            </button>
          </form>

          {/* Backend Connection Config */}
          <div className="server-config">
            <div className="form-group">
              <label htmlFor="server-url">Backend Server API URL</label>
              <input
                id="server-url"
                type="text"
                className="server-input"
                placeholder="http://localhost:5000"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Right Dashboard/Results View */}
        <section className="glass-card" style={{ width: '100%' }}>
          <h2 className="card-title">
            <span>📊</span> Visualizer Dashboard
          </h2>

          {/* Error Banner */}
          {error && (
            <div className="error-banner">
              <span>❌</span>
              <div>
                <strong>API Request Failed:</strong> {error}
              </div>
            </div>
          )}

          {response ? (
            <div>
              {/* Summary Stats */}
              <div className="summary-grid">
                <div className="summary-tile trees">
                  <div className="summary-val">{response.summary.total_trees}</div>
                  <div className="summary-label">Total Trees</div>
                </div>
                <div className="summary-tile cycles">
                  <div className="summary-val">{response.summary.total_cycles}</div>
                  <div className="summary-label">Total Cycles</div>
                </div>
                <div className="summary-tile largest">
                  <div className="summary-val">
                    {response.summary.largest_tree_root || 'N/A'}
                  </div>
                  <div className="summary-label">Largest Tree Root</div>
                </div>
              </div>

              {/* Edge Anomalies (Duplicates / Invalid Entries) */}
              <div className="anomaly-section">
                {/* Invalid Entries */}
                <div className="anomaly-card">
                  <div className="anomaly-title">
                    <span>Invalid Format Entries</span>
                    <span className={`badge-count ${response.invalid_entries.length > 0 ? 'danger' : ''}`}>
                      {response.invalid_entries.length}
                    </span>
                  </div>
                  <div className="anomaly-list">
                    {response.invalid_entries.length > 0 ? (
                      response.invalid_entries.map((val, i) => (
                        <span key={i} className="anomaly-item invalid">{val}</span>
                      ))
                    ) : (
                      <span className="empty-placeholder-text">None detected</span>
                    )}
                  </div>
                </div>

                {/* Duplicate Edges */}
                <div className="anomaly-card">
                  <div className="anomaly-title">
                    <span>Duplicate Edges</span>
                    <span className={`badge-count ${response.duplicate_edges.length > 0 ? 'warning' : ''}`}>
                      {response.duplicate_edges.length}
                    </span>
                  </div>
                  <div className="anomaly-list">
                    {response.duplicate_edges.length > 0 ? (
                      response.duplicate_edges.map((val, i) => (
                        <span key={i} className="anomaly-item duplicate">{val}</span>
                      ))
                    ) : (
                      <span className="empty-placeholder-text">None detected</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Hierarchies Trees Visualizer */}
              <h3 className="card-title" style={{ fontSize: '1.1rem', marginBottom: '15px' }}>
                Connected Components ({response.hierarchies.length})
              </h3>

              <div className="hierarchies-container">
                {response.hierarchies.length > 0 ? (
                  response.hierarchies.map((hier, idx) => {
                    const isCyclic = hier.has_cycle;
                    return (
                      <div
                        key={idx}
                        className={`hierarchy-card ${isCyclic ? 'cyclic-border' : 'tree-border'}`}
                      >
                        {/* Hierarchy Card Header */}
                        <div className="hierarchy-card-header">
                          <div className="hierarchy-root-title">
                            <span className="root-badge">{hier.root}</span>
                            <h3>Component Rooted at "{hier.root}"</h3>
                          </div>
                          <div className="hierarchy-meta">
                            {isCyclic ? (
                              <span className="meta-pill cycle">CYCLE DETECTED</span>
                            ) : (
                              <>
                                <span className="meta-pill tree">VALID TREE</span>
                                <span className="meta-pill depth">DEPTH: {hier.depth}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Hierarchy Card Body */}
                        <div className="hierarchy-card-body">
                          {isCyclic ? (
                            <div className="cycle-warning-banner">
                              <span className="cycle-warning-icon">⚠️</span>
                              <div>
                                <strong>Pure Cycle Detected:</strong> This component contains circular references. Lexicographically smallest node <strong>"{hier.root}"</strong> was selected as root. Custom hierarchy tree structure and depth measurements are disabled for cyclic groups.
                              </div>
                            </div>
                          ) : (
                            <HierarchyTree treeData={hier.tree} />
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="empty-state">
                    <span className="empty-state-icon">🏜️</span>
                    <h4>No valid components found</h4>
                    <p>Enter edge strings like "A-&gt;B" to visualize hierarchy trees.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Empty UI State */
            <div className="empty-state">
              <span className="empty-state-icon">🌿</span>
              <h4>Ready to Visualize</h4>
              <p>
                Configure the edge list in the left panel and click <strong>"Generate Hierarchies"</strong> to see details.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
