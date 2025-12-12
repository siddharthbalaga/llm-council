# Component Usage Guide

## Quick Reference for New Components

### HelpIcon Component

```jsx
import { HelpIcon } from './components/Tooltip';

// Basic usage
<HelpIcon 
  tooltip="Your explanation here"
  position="top"
/>

// In a label
<label>
  Feature Name
  <HelpIcon 
    tooltip="What this feature does and how to use it"
    position="right"
  />
</label>

// In a button or card
<div className="feature-card">
  <h3>
    Feature Title
    <HelpIcon 
      tooltip="Detailed explanation of this feature"
      position="bottom"
    />
  </h3>
</div>
```

**Props:**
- `tooltip` (string, required): The text to display
- `position` (string, optional): "top", "bottom", "left", "right" (default: "top")

---

### ModeVisualizer Component

```jsx
import ModeVisualizer from './components/ModeVisualizer';

// Show a specific mode's visualization
<ModeVisualizer mode="star" />
<ModeVisualizer mode="mesh" />
<ModeVisualizer mode="chain" />
<ModeVisualizer mode="tree" />

// In a card with explanation
<div className="mode-explanation">
  <h4>Star Mode</h4>
  <p>All respond → Chairman synthesizes</p>
  <ModeVisualizer mode="star" />
</div>
```

**Props:**
- `mode` (string, required): "star", "mesh", "chain", or "tree"

---

### WorkflowDiagram Component

```jsx
import WorkflowDiagram from './components/WorkflowDiagram';

// LLM Council workflow
<WorkflowDiagram type="llm" />

// Persona Council workflow
<WorkflowDiagram type="persona" />

// In a collapsible section
{showWorkflow && <WorkflowDiagram type="llm" />}
```

**Props:**
- `type` (string, required): "llm" or "persona"

---

### Tooltip Component (Low-level)

```jsx
import Tooltip from './components/Tooltip';

// Custom trigger element
<Tooltip 
  content="Your tooltip content"
  position="top"
>
  <button>Hover me</button>
</Tooltip>

// With complex content
<Tooltip 
  content={
    <div>
      <strong>Title</strong>
      <p>Description here</p>
    </div>
  }
  position="right"
>
  <span className="info-icon">ℹ️</span>
</Tooltip>
```

**Props:**
- `content` (string | ReactNode, required): Content to show in tooltip
- `children` (ReactNode, required): Element that triggers the tooltip
- `position` (string, optional): "top", "bottom", "left", "right" (default: "top")

---

## CSS Classes Available

### For Tooltips
- `.tooltip-wrapper` - Container
- `.tooltip-trigger` - The clickable/hoverable element
- `.tooltip-content` - The tooltip itself
- `.help-icon` - The "?" help icon

### For Mode Visualizations
- `.mode-visualizer` - Container
- `.mode-viz` - The SVG element
- `.persona-node` - Persona circles
- `.chairman-node` - Chairman circle (with crown)
- `.connection-line` - Lines between nodes

### For Workflow Diagrams
- `.workflow-diagram` - Container
- `.workflow-header` - Title section
- `.workflow-stages` - Stages container
- `.workflow-stage` - Individual stage
- `.workflow-arrow` - Arrow between stages
- `.workflow-benefit` - Benefit item in footer

---

## Example Implementations

### Adding Help to a New Feature

```jsx
function MyNewFeature() {
  return (
    <div className="feature-section">
      <div className="section-header">
        <h3>Advanced Settings</h3>
        <HelpIcon 
          tooltip="These settings control how your council behaves. Hover over each option for more details."
          position="right"
        />
      </div>
      
      <div className="setting-item">
        <label>
          Temperature
          <HelpIcon 
            tooltip="Higher values make responses more creative. Lower values make them more focused."
            position="top"
          />
        </label>
        <input type="range" min="0" max="1" step="0.1" />
      </div>
    </div>
  );
}
```

### Creating a Mode Selector with Previews

```jsx
function ModeSelector({ selectedMode, onModeChange }) {
  const modes = ['star', 'mesh', 'chain', 'tree'];
  
  return (
    <div className="mode-selector">
      <h3>
        Choose Interaction Mode
        <HelpIcon 
          tooltip="The interaction mode determines how your personas collaborate."
          position="right"
        />
      </h3>
      
      <div className="mode-grid">
        {modes.map(mode => (
          <div 
            key={mode}
            className={`mode-card ${selectedMode === mode ? 'selected' : ''}`}
            onClick={() => onModeChange(mode)}
          >
            <div className="mode-header">
              <span>{getModeIcon(mode)} {getModeLabel(mode)}</span>
              <HelpIcon 
                tooltip={getModeDescription(mode)}
                position="top"
              />
            </div>
            {selectedMode === mode && (
              <ModeVisualizer mode={mode} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Adding Workflow to Empty State

```jsx
function EmptyState({ councilType }) {
  const [showWorkflow, setShowWorkflow] = useState(false);
  
  return (
    <div className="empty-state">
      <h2>Your Council Awaits</h2>
      <p>Ask a question to begin</p>
      
      <button 
        className="workflow-toggle"
        onClick={() => setShowWorkflow(!showWorkflow)}
      >
        {showWorkflow ? 'Hide' : 'Show'} How It Works
      </button>
      
      {showWorkflow && (
        <WorkflowDiagram type={councilType} />
      )}
    </div>
  );
}
```

---

## Styling Tips

### Custom Help Icon Colors

```css
.help-icon.custom {
  background: var(--accent-purple);
  border-color: var(--accent-purple);
  color: white;
}

.help-icon.custom:hover {
  background: var(--accent-purple);
  opacity: 0.8;
}
```

### Custom Tooltip Styling

```css
.tooltip-content.custom {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
  border: none;
  color: white;
  max-width: 320px;
}
```

### Responsive Adjustments

```css
@media (max-width: 768px) {
  .mode-visualizer {
    max-height: 120px; /* Smaller on mobile */
  }
  
  .tooltip-content {
    max-width: 240px; /* Narrower on mobile */
  }
}
```

---

## Accessibility Considerations

1. **Help icons** have `cursor: help` for proper cursor indication
2. **Tooltips** are triggered by both hover and click (mobile-friendly)
3. **Stage tabs** have `title` attributes for screen readers
4. **SVG diagrams** have proper semantic structure

---

## Performance Notes

1. **Tooltips** use CSS transitions (no JS animations)
2. **SVG diagrams** are static (not re-rendered unnecessarily)
3. **Workflow diagrams** can be lazy-loaded if needed
4. **Help icons** are lightweight (no external images)

---

## Common Patterns

### Feature with Help
```jsx
<div className="feature">
  <label>
    Feature Name
    <HelpIcon tooltip="Explanation" />
  </label>
  <FeatureContent />
</div>
```

### Mode with Visualization
```jsx
<div className="mode-option">
  <div className="mode-header">
    <span>Mode Name</span>
    <HelpIcon tooltip="When to use this" />
  </div>
  {isSelected && <ModeVisualizer mode={modeName} />}
</div>
```

### Collapsible Workflow
```jsx
{showDetails && <WorkflowDiagram type="llm" />}
```

---

## Testing Tips

1. **Hover states**: Test on desktop with mouse
2. **Click states**: Test on mobile/touch devices
3. **Tooltip positioning**: Test near edges of screen
4. **SVG rendering**: Test on different screen sizes
5. **Accessibility**: Test with keyboard navigation

---

## Questions?

For more examples, see:
- `App.jsx` - Welcome screen implementation
- `CouncilSetup.jsx` - Mode selection with tooltips
- `LLMCouncilView.jsx` - Empty state with workflow
- `PersonaCouncilView.jsx` - Header with mode help

Enjoy building a better user experience! 🎉

