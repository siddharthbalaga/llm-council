import './WorkflowDiagram.css';

export default function WorkflowDiagram({ type = 'llm' }) {
  if (type === 'llm') {
    return <LLMWorkflowDiagram />;
  }
  return <PersonaWorkflowDiagram />;
}

function LLMWorkflowDiagram() {
  return (
    <div className="workflow-diagram">
      <div className="workflow-header">
        <h3>🤖 LLM Council 3-Stage Process</h3>
        <p>How multiple AI models collaborate to give you the best answer</p>
      </div>
      
      <div className="workflow-stages">
        <div className="workflow-stage">
          <div className="stage-badge stage-1">Stage 1</div>
          <div className="stage-icon">💭</div>
          <h4>First Opinions</h4>
          <p>Each AI model (GPT, Claude, Gemini, Grok) responds independently to your question</p>
          <div className="stage-visual">
            <div className="model-bubble">🤖 GPT</div>
            <div className="model-bubble">🤖 Claude</div>
            <div className="model-bubble">🤖 Gemini</div>
            <div className="model-bubble">🤖 Grok</div>
          </div>
        </div>

        <div className="workflow-arrow">→</div>

        <div className="workflow-stage">
          <div className="stage-badge stage-2">Stage 2</div>
          <div className="stage-icon">🔍</div>
          <h4>Anonymous Peer Review</h4>
          <p>Each model reviews and ranks the other responses without knowing who wrote what</p>
          <div className="stage-visual">
            <div className="review-grid">
              <div className="review-item">Response A: 1st</div>
              <div className="review-item">Response B: 2nd</div>
              <div className="review-item">Response C: 3rd</div>
            </div>
          </div>
        </div>

        <div className="workflow-arrow">→</div>

        <div className="workflow-stage">
          <div className="stage-badge stage-3">Stage 3</div>
          <div className="stage-icon">✨</div>
          <h4>Final Synthesis</h4>
          <p>The Chairman (top-ranked model) creates a final answer incorporating the best insights</p>
          <div className="stage-visual">
            <div className="synthesis-box">
              <div className="chairman-badge">👑 Chairman</div>
              <div className="synthesis-content">Final Answer</div>
            </div>
          </div>
        </div>
      </div>

      <div className="workflow-footer">
        <div className="workflow-benefit">
          <span className="benefit-icon">✓</span>
          <span>Multiple perspectives</span>
        </div>
        <div className="workflow-benefit">
          <span className="benefit-icon">✓</span>
          <span>Peer validation</span>
        </div>
        <div className="workflow-benefit">
          <span className="benefit-icon">✓</span>
          <span>Best insights combined</span>
        </div>
      </div>
    </div>
  );
}

function PersonaWorkflowDiagram() {
  return (
    <div className="workflow-diagram persona">
      <div className="workflow-header">
        <h3>🎭 Persona Council Process</h3>
        <p>How diverse personas deliberate on your question</p>
      </div>
      
      <div className="workflow-stages vertical">
        <div className="workflow-stage compact">
          <div className="stage-badge">1</div>
          <div className="stage-content">
            <h4>🎭 Perspectives</h4>
            <p>Each persona shares their unique viewpoint</p>
          </div>
        </div>

        <div className="workflow-arrow vertical">↓</div>

        <div className="workflow-stage compact">
          <div className="stage-badge">2</div>
          <div className="stage-content">
            <h4>⚔️ Debate (Mesh)</h4>
            <p>Personas challenge and refine each other's ideas</p>
          </div>
        </div>

        <div className="workflow-arrow vertical">↓</div>

        <div className="workflow-stage compact">
          <div className="stage-badge">3</div>
          <div className="stage-content">
            <h4>✨ Synthesis</h4>
            <p>Chairman weaves together the council's wisdom</p>
          </div>
        </div>
      </div>
    </div>
  );
}

