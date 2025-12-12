import './ModeVisualizer.css';

export default function ModeVisualizer({ mode }) {
  const visualizations = {
    star: <StarModeViz />,
    mesh: <MeshModeViz />,
    chain: <ChainModeViz />,
    tree: <TreeModeViz />,
  };

  return (
    <div className="mode-visualizer">
      {visualizations[mode] || visualizations.star}
    </div>
  );
}

function StarModeViz() {
  return (
    <svg className="mode-viz" viewBox="0 0 200 160" fill="none">
      {/* Outer personas */}
      <circle cx="100" cy="30" r="12" className="persona-node" />
      <circle cx="40" cy="80" r="12" className="persona-node" />
      <circle cx="160" cy="80" r="12" className="persona-node" />
      <circle cx="70" cy="140" r="12" className="persona-node" />
      <circle cx="130" cy="140" r="12" className="persona-node" />
      
      {/* Center chairman */}
      <circle cx="100" cy="85" r="16" className="chairman-node" />
      <text x="100" y="90" className="node-text">👑</text>
      
      {/* Connections */}
      <line x1="100" y1="30" x2="100" y2="69" className="connection-line" />
      <line x1="40" y1="80" x2="84" y2="85" className="connection-line" />
      <line x1="160" y1="80" x2="116" y2="85" className="connection-line" />
      <line x1="70" y1="140" x2="90" y2="99" className="connection-line" />
      <line x1="130" y1="140" x2="110" y2="99" className="connection-line" />
      
      <text x="100" y="25" className="viz-label" textAnchor="middle">All Respond</text>
      <text x="100" y="125" className="viz-label" textAnchor="middle">Chairman Synthesizes</text>
    </svg>
  );
}

function MeshModeViz() {
  return (
    <svg className="mode-viz" viewBox="0 0 240 140" fill="none">
      {/* Step 1: Initial responses */}
      <g className="viz-step">
        <circle cx="30" cy="30" r="10" className="persona-node small" />
        <circle cx="30" cy="60" r="10" className="persona-node small" />
        <circle cx="30" cy="90" r="10" className="persona-node small" />
        <text x="30" y="115" className="viz-label small" textAnchor="middle">1. Respond</text>
      </g>
      
      {/* Step 2: Debate */}
      <g className="viz-step">
        <circle cx="120" cy="40" r="10" className="persona-node small debate" />
        <circle cx="100" cy="70" r="10" className="persona-node small debate" />
        <circle cx="140" cy="70" r="10" className="persona-node small debate" />
        {/* Mesh connections */}
        <line x1="120" y1="40" x2="100" y2="70" className="connection-line mesh" />
        <line x1="120" y1="40" x2="140" y2="70" className="connection-line mesh" />
        <line x1="100" y1="70" x2="140" y2="70" className="connection-line mesh" />
        <text x="120" y="115" className="viz-label small" textAnchor="middle">2. Debate</text>
      </g>
      
      {/* Step 3: Synthesis */}
      <g className="viz-step">
        <circle cx="210" cy="60" r="14" className="chairman-node" />
        <text x="210" y="64" className="node-text small">👑</text>
        <text x="210" y="115" className="viz-label small" textAnchor="middle">3. Synthesis</text>
      </g>
      
      {/* Arrows */}
      <path d="M 50 60 L 80 60" className="arrow-line" markerEnd="url(#arrowhead)" />
      <path d="M 150 60 L 185 60" className="arrow-line" markerEnd="url(#arrowhead)" />
      
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
          <polygon points="0 0, 10 3, 0 6" fill="var(--accent-gold)" opacity="0.5" />
        </marker>
      </defs>
    </svg>
  );
}

function ChainModeViz() {
  return (
    <svg className="mode-viz" viewBox="0 0 280 100" fill="none">
      {/* Chain sequence */}
      <circle cx="30" cy="50" r="12" className="persona-node" />
      <text x="30" y="75" className="viz-label small" textAnchor="middle">P1</text>
      
      <circle cx="90" cy="50" r="12" className="persona-node" />
      <text x="90" y="75" className="viz-label small" textAnchor="middle">P2</text>
      
      <circle cx="150" cy="50" r="12" className="persona-node" />
      <text x="150" y="75" className="viz-label small" textAnchor="middle">P3</text>
      
      <circle cx="210" cy="50" r="12" className="persona-node" />
      <text x="210" y="75" className="viz-label small" textAnchor="middle">P4</text>
      
      <circle cx="270" cy="50" r="14" className="chairman-node" />
      <text x="270" y="54" className="node-text small">👑</text>
      <text x="270" y="75" className="viz-label small" textAnchor="middle">Final</text>
      
      {/* Chain links */}
      <path d="M 42 50 L 78 50" className="arrow-line" markerEnd="url(#arrowhead2)" />
      <path d="M 102 50 L 138 50" className="arrow-line" markerEnd="url(#arrowhead2)" />
      <path d="M 162 50 L 198 50" className="arrow-line" markerEnd="url(#arrowhead2)" />
      <path d="M 222 50 L 256 50" className="arrow-line" markerEnd="url(#arrowhead2)" />
      
      <text x="140" y="25" className="viz-label" textAnchor="middle">Sequential Refinement →</text>
      
      <defs>
        <marker id="arrowhead2" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
          <polygon points="0 0, 10 3, 0 6" fill="var(--accent-gold)" opacity="0.5" />
        </marker>
      </defs>
    </svg>
  );
}

function TreeModeViz() {
  return (
    <svg className="mode-viz" viewBox="0 0 200 180" fill="none">
      {/* Chairman at top */}
      <circle cx="100" cy="25" r="14" className="chairman-node" />
      <text x="100" y="29" className="node-text small">👑</text>
      <text x="100" y="50" className="viz-label small" textAnchor="middle">Delegates</text>
      
      {/* Specialists below */}
      <circle cx="40" cy="100" r="12" className="persona-node specialist" />
      <text x="40" y="125" className="viz-label small" textAnchor="middle">S1</text>
      
      <circle cx="100" cy="100" r="12" className="persona-node specialist" />
      <text x="100" y="125" className="viz-label small" textAnchor="middle">S2</text>
      
      <circle cx="160" cy="100" r="12" className="persona-node specialist" />
      <text x="160" y="125" className="viz-label small" textAnchor="middle">S3</text>
      
      {/* Back to chairman */}
      <circle cx="100" cy="155" r="14" className="chairman-node" />
      <text x="100" y="159" className="node-text small">👑</text>
      
      {/* Connections down */}
      <line x1="100" y1="39" x2="40" y2="88" className="connection-line tree" />
      <line x1="100" y1="39" x2="100" y2="88" className="connection-line tree" />
      <line x1="100" y1="39" x2="160" y2="88" className="connection-line tree" />
      
      {/* Connections up */}
      <line x1="40" y1="112" x2="90" y2="143" className="connection-line tree-return" />
      <line x1="100" y1="112" x2="100" y2="143" className="connection-line tree-return" />
      <line x1="160" y1="112" x2="110" y2="143" className="connection-line tree-return" />
    </svg>
  );
}

