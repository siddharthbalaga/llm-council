import { useState, useEffect } from 'react';
import './NewCouncilModal.css';

export default function NewCouncilModal({
  type,
  personas,
  templates,
  modes,
  onCreateLLM,
  onCreatePersona,
  onClose,
  onChangeType,
}) {
  // For persona council setup
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedPersonas, setSelectedPersonas] = useState([]);
  const [selectedChairman, setSelectedChairman] = useState(null);
  const [selectedMode, setSelectedMode] = useState('star');

  // Auto-fill from template
  useEffect(() => {
    if (selectedTemplate) {
      const template = templates.find(t => t.id === selectedTemplate);
      if (template) {
        setSelectedPersonas(template.default_personas);
        setSelectedChairman(template.default_chairman);
        setSelectedMode(template.recommended_mode);
      }
    }
  }, [selectedTemplate, templates]);

  const togglePersona = (personaId) => {
    if (selectedPersonas.includes(personaId)) {
      setSelectedPersonas(selectedPersonas.filter(id => id !== personaId));
      if (selectedChairman === personaId) setSelectedChairman(null);
    } else {
      setSelectedPersonas([...selectedPersonas, personaId]);
    }
  };

  const handleCreatePersona = () => {
    onCreatePersona({
      template_id: selectedTemplate,
      persona_ids: selectedPersonas,
      chairman_id: selectedChairman || selectedPersonas[0],
      interaction_mode: selectedMode,
    });
  };

  const getPersonaById = (id) => personas.personas?.find(p => p.id === id);

  // Type selection view (initial)
  if (!type) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content type-select" onClick={e => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose}>×</button>
          <h2>Start a New Council</h2>
          <p className="modal-subtitle">Choose how you want your council to work</p>
          
          <div className="type-options">
            <div className="type-option" onClick={() => onChangeType('llm')}>
              <div className="type-icon">🤖</div>
              <h3>LLM Council</h3>
              <p>Multiple AI models (GPT, Claude, Gemini, Grok) respond to your question, review each other's answers anonymously, and a Chairman synthesizes the final response.</p>
              <div className="type-badge">Original 3-Stage Process</div>
            </div>
            
            <div className="type-option" onClick={() => onChangeType('persona')}>
              <div className="type-icon">🎭</div>
              <h3>Persona Council</h3>
              <p>AI personas inspired by great thinkers (Socrates, Steve Jobs) or archetypal roles (Visionary, Skeptic) debate your question with different interaction modes.</p>
              <div className="type-badge">Customizable Personas</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LLM Council - instant creation
  if (type === 'llm') {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content llm-confirm" onClick={e => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose}>×</button>
          <div className="confirm-icon">🤖</div>
          <h2>Start LLM Council</h2>
          <p>Your question will be sent to multiple AI models:</p>
          
          <div className="llm-models">
            <div className="model-chip">GPT-4</div>
            <div className="model-chip">Claude</div>
            <div className="model-chip">Gemini</div>
            <div className="model-chip">Grok</div>
          </div>
          
          <div className="process-summary">
            <div className="process-item">
              <span className="num">1</span>
              <span>Each model responds independently</span>
            </div>
            <div className="process-item">
              <span className="num">2</span>
              <span>Models anonymously review & rank each other</span>
            </div>
            <div className="process-item">
              <span className="num">3</span>
              <span>Chairman synthesizes the final answer</span>
            </div>
          </div>
          
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => onChangeType(null)}>← Back</button>
            <button className="btn primary" onClick={onCreateLLM}>
              Start Council →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Persona Council - multi-step setup
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content persona-setup" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        
        {/* Progress */}
        <div className="setup-progress">
          <div className={`progress-dot ${step >= 1 ? 'active' : ''}`}>1</div>
          <div className="progress-line" />
          <div className={`progress-dot ${step >= 2 ? 'active' : ''}`}>2</div>
          <div className="progress-line" />
          <div className={`progress-dot ${step >= 3 ? 'active' : ''}`}>3</div>
        </div>

        {/* Step 1: Template */}
        {step === 1 && (
          <div className="setup-step">
            <h2>Choose a Template</h2>
            <p className="step-desc">Start with a pre-built council or create custom</p>
            
            <div className="templates-grid">
              <div
                className={`template-card custom ${!selectedTemplate ? 'selected' : ''}`}
                onClick={() => setSelectedTemplate(null)}
              >
                <span className="template-icon">✨</span>
                <span className="template-name">Custom</span>
              </div>
              {templates.map(t => (
                <div
                  key={t.id}
                  className={`template-card ${selectedTemplate === t.id ? 'selected' : ''}`}
                  onClick={() => setSelectedTemplate(t.id)}
                >
                  <span className="template-icon">{t.icon}</span>
                  <span className="template-name">{t.name}</span>
                </div>
              ))}
            </div>
            
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => onChangeType(null)}>← Back</button>
              <button className="btn primary" onClick={() => setStep(2)}>Continue →</button>
            </div>
          </div>
        )}

        {/* Step 2: Personas */}
        {step === 2 && (
          <div className="setup-step">
            <h2>Select Personas</h2>
            <p className="step-desc">Choose at least 2 personas ({selectedPersonas.length} selected)</p>
            
            <div className="personas-scroll">
              <div className="persona-group">
                <h4>🎭 Archetypes</h4>
                <div className="personas-row">
                  {personas.archetypes?.map(p => (
                    <div
                      key={p.id}
                      className={`persona-chip ${selectedPersonas.includes(p.id) ? 'selected' : ''}`}
                      onClick={() => togglePersona(p.id)}
                    >
                      <span className="chip-icon">{p.icon}</span>
                      <span className="chip-name">{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="persona-group">
                <h4>👤 Real People Inspired</h4>
                <div className="personas-row">
                  {personas.real_people?.map(p => (
                    <div
                      key={p.id}
                      className={`persona-chip ${selectedPersonas.includes(p.id) ? 'selected' : ''}`}
                      onClick={() => togglePersona(p.id)}
                    >
                      <span className="chip-icon">{p.icon}</span>
                      <span className="chip-name">{p.name.split('-')[0]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setStep(1)}>← Back</button>
              <button 
                className="btn primary" 
                onClick={() => setStep(3)}
                disabled={selectedPersonas.length < 2}
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Configure */}
        {step === 3 && (
          <div className="setup-step">
            <h2>Configure Council</h2>
            <p className="step-desc">Set chairman and interaction mode</p>
            
            <div className="config-group">
              <label>👑 Chairman (synthesizes final answer)</label>
              <div className="chairman-options">
                {selectedPersonas.map(id => {
                  const p = getPersonaById(id);
                  return p ? (
                    <div
                      key={id}
                      className={`chairman-chip ${selectedChairman === id ? 'selected' : ''}`}
                      onClick={() => setSelectedChairman(id)}
                    >
                      <span>{p.icon}</span>
                      <span>{p.name.split('-')[0]}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
            
            <div className="config-group">
              <label>🔄 Interaction Mode</label>
              <div className="mode-options">
                {modes.map(m => (
                  <div
                    key={m.mode}
                    className={`mode-chip ${selectedMode === m.mode ? 'selected' : ''}`}
                    onClick={() => setSelectedMode(m.mode)}
                  >
                    <span className="mode-icon">{m.icon}</span>
                    <span className="mode-name">{m.name}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setStep(2)}>← Back</button>
              <button 
                className="btn primary create" 
                onClick={handleCreatePersona}
                disabled={!selectedChairman}
              >
                ⚡ Create Council
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

