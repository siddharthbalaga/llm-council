import { useState, useEffect } from 'react';
import { HelpIcon } from './Tooltip';
import ModeVisualizer from './ModeVisualizer';
import './CouncilSetup.css';

export default function CouncilSetup({
  personas,
  templates,
  modes,
  onCreateCouncil,
  onCancel,
}) {
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedPersonas, setSelectedPersonas] = useState([]);
  const [selectedChairman, setSelectedChairman] = useState(null);
  const [selectedMode, setSelectedMode] = useState('star');
  const [councilName, setCouncilName] = useState('');

  // When template is selected, pre-fill personas and chairman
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
      if (selectedChairman === personaId) {
        setSelectedChairman(null);
      }
    } else {
      setSelectedPersonas([...selectedPersonas, personaId]);
    }
  };

  const handleCreate = () => {
    onCreateCouncil({
      template_id: selectedTemplate,
      name: councilName || null,
      persona_ids: selectedPersonas,
      chairman_id: selectedChairman || selectedPersonas[0],
      interaction_mode: selectedMode,
    });
  };

  const canProceed = () => {
    switch (step) {
      case 1: return true; // Template selection is optional
      case 2: return selectedPersonas.length >= 2;
      case 3: return selectedChairman && selectedMode;
      default: return false;
    }
  };

  const getPersonaById = (id) => {
    return personas.personas?.find(p => p.id === id);
  };

  const getModeTooltip = (mode) => {
    const tooltips = {
      star: "⭐ Star Mode: All personas respond independently, then the Chairman synthesizes. Best for quick diverse opinions without debate.",
      mesh: "🔗 Mesh Mode: Personas respond, then debate each other's ideas, then Chairman synthesizes. Best for complex topics requiring discussion.",
      chain: "⛓️ Chain Mode: Personas respond sequentially, each building on the previous response. Best for iterative refinement and development.",
      tree: "🌳 Tree Mode: Chairman delegates specific aspects to specialist personas, then synthesizes their responses. Best for multi-faceted problems."
    };
    return tooltips[mode] || tooltips.star;
  };

  return (
    <div className="council-setup">
      <div className="setup-container">
        {/* Progress */}
        <div className="setup-progress">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Template</span>
          </div>
          <div className="progress-line" />
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Personas</span>
          </div>
          <div className="progress-line" />
          <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
            <span className="step-number">3</span>
            <span className="step-label">Configure</span>
          </div>
        </div>

        {/* Step 1: Template Selection */}
        {step === 1 && (
          <div className="setup-step">
            <div className="step-header">
              <h2>Choose a Council Type</h2>
              <p>Start with a pre-built council or create your own</p>
            </div>

            <div className="templates-grid">
              <div
                className={`template-card custom ${!selectedTemplate ? 'selected' : ''}`}
                onClick={() => setSelectedTemplate(null)}
              >
                <div className="template-icon">✨</div>
                <div className="template-name">Custom Council</div>
                <div className="template-desc">Build your own from scratch</div>
              </div>

              {templates.map((template) => (
                <div
                  key={template.id}
                  className={`template-card ${selectedTemplate === template.id ? 'selected' : ''}`}
                  onClick={() => setSelectedTemplate(template.id)}
                  style={{ '--template-color': template.color }}
                >
                  <div className="template-icon">{template.icon}</div>
                  <div className="template-name">{template.name}</div>
                  <div className="template-desc">{template.description}</div>
                  <div className="template-meta">
                    <span>{template.default_personas.length} personas</span>
                    <span>•</span>
                    <span>{template.recommended_mode} mode</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Persona Selection */}
        {step === 2 && (
          <div className="setup-step">
            <div className="step-header">
              <h2>Select Council Members</h2>
              <p>Choose at least 2 personas for your council</p>
            </div>

            <div className="persona-sections">
              {/* Archetypes */}
              <div className="persona-section">
                <h3 className="section-title">
                  <span className="icon">🎭</span>
                  Archetypal Personas
                </h3>
                <p className="section-desc">Universal thinking roles</p>
                <div className="personas-grid">
                  {personas.archetypes?.map((persona) => (
                    <div
                      key={persona.id}
                      className={`persona-card ${selectedPersonas.includes(persona.id) ? 'selected' : ''}`}
                      onClick={() => togglePersona(persona.id)}
                      style={{ '--persona-color': persona.color }}
                    >
                      <div className="persona-header">
                        <span className="persona-icon">{persona.icon}</span>
                        <span className="persona-name">{persona.name}</span>
                      </div>
                      <div className="persona-title">{persona.title}</div>
                      <div className="persona-desc">{persona.description}</div>
                      {selectedPersonas.includes(persona.id) && (
                        <div className="selected-badge">✓</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Real People */}
              <div className="persona-section">
                <h3 className="section-title">
                  <span className="icon">👤</span>
                  Inspired by Real Thinkers
                </h3>
                <p className="section-desc">AI personas inspired by notable figures</p>
                <div className="personas-grid">
                  {personas.real_people?.map((persona) => (
                    <div
                      key={persona.id}
                      className={`persona-card ${selectedPersonas.includes(persona.id) ? 'selected' : ''}`}
                      onClick={() => togglePersona(persona.id)}
                      style={{ '--persona-color': persona.color }}
                    >
                      <div className="persona-header">
                        <span className="persona-icon">{persona.icon}</span>
                        <span className="persona-name">{persona.name}</span>
                      </div>
                      <div className="persona-title">{persona.title}</div>
                      <div className="persona-desc">{persona.description}</div>
                      <div className="persona-disclaimer">{persona.inspiration}</div>
                      {selectedPersonas.includes(persona.id) && (
                        <div className="selected-badge">✓</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="selection-summary">
              <span className="summary-count">{selectedPersonas.length} personas selected</span>
              <div className="selected-avatars">
                {selectedPersonas.map(id => {
                  const p = getPersonaById(id);
                  return p ? (
                    <span key={id} className="mini-avatar" title={p.name}>
                      {p.icon}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Configuration */}
        {step === 3 && (
          <div className="setup-step">
            <div className="step-header">
              <h2>Configure Your Council</h2>
              <p>Set up how your council will deliberate</p>
            </div>

            <div className="config-sections">
              {/* Council Name */}
              <div className="config-section">
                <label className="config-label">Council Name (optional)</label>
                <input
                  type="text"
                  className="config-input"
                  placeholder="e.g., Product Strategy Discussion"
                  value={councilName}
                  onChange={(e) => setCouncilName(e.target.value)}
                />
              </div>

              {/* Chairman Selection */}
              <div className="config-section">
                <label className="config-label">
                  <span className="icon">👑</span>
                  Select Chairman
                  <HelpIcon 
                    tooltip="The Chairman leads the council and synthesizes all perspectives into the final answer. Choose a persona whose thinking style matches your desired outcome."
                    position="right"
                  />
                </label>
                <p className="config-desc">The chairman synthesizes the council's wisdom into the final answer</p>
                <div className="chairman-options">
                  {selectedPersonas.map(id => {
                    const p = getPersonaById(id);
                    return p ? (
                      <div
                        key={id}
                        className={`chairman-option ${selectedChairman === id ? 'selected' : ''}`}
                        onClick={() => setSelectedChairman(id)}
                      >
                        <span className="chairman-icon">{p.icon}</span>
                        <span className="chairman-name">{p.name}</span>
                        {selectedChairman === id && <span className="crown">👑</span>}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              {/* Mode Selection */}
              <div className="config-section">
                <label className="config-label">
                  <span className="icon">🔄</span>
                  Interaction Mode
                  <HelpIcon 
                    tooltip="Choose how your council members will collaborate. Each mode creates different dynamics and is suited for different types of questions."
                    position="right"
                  />
                </label>
                <p className="config-desc">How the council members will interact</p>
                <div className="mode-options">
                  {modes.map((mode) => (
                    <div
                      key={mode.mode}
                      className={`mode-option ${selectedMode === mode.mode ? 'selected' : ''}`}
                      onClick={() => setSelectedMode(mode.mode)}
                    >
                      <div className="mode-header">
                        <span className="mode-icon">{mode.icon}</span>
                        <span className="mode-name">{mode.name}</span>
                        <HelpIcon 
                          tooltip={getModeTooltip(mode.mode)}
                          position="top"
                        />
                      </div>
                      <div className="mode-subtitle">{mode.subtitle}</div>
                      <div className="mode-desc">{mode.description}</div>
                      <div className="mode-flow">{mode.flow}</div>
                      {selectedMode === mode.mode && (
                        <div className="mode-viz-container">
                          <ModeVisualizer mode={mode.mode} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="setup-nav">
          {step > 1 ? (
            <button className="nav-btn secondary" onClick={() => setStep(step - 1)}>
              ← Back
            </button>
          ) : (
            <button className="nav-btn secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
          
          {step < 3 ? (
            <button
              className="nav-btn primary"
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
            >
              Continue →
            </button>
          ) : (
            <button
              className="nav-btn primary create"
              onClick={handleCreate}
              disabled={!canProceed()}
            >
              <span>⚡</span> Convene Council
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

