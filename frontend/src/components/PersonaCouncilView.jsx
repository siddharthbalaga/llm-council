import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { HelpIcon } from './Tooltip';
import ModeVisualizer from './ModeVisualizer';
import './PersonaCouncilView.css';

export default function CouncilView({
  council,
  personas,
  onSendMessage,
  isLoading,
  onRename,
  onDelete,
}) {
  const [input, setInput] = useState('');
  const [showActions, setShowActions] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const actionsRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [council?.messages]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setShowActions(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleRenameSubmit = () => {
    if (renameValue.trim() && onRename) {
      onRename(renameValue.trim());
    }
    setIsRenaming(false);
    setRenameValue('');
  };

  const getPersonaById = (id) => {
    return personas.personas?.find(p => p.id === id);
  };

  const getModeInfo = (mode) => {
    const modes = {
      star: { name: 'Star Mode', icon: '⭐', desc: 'All perspectives → Chairman synthesizes' },
      mesh: { name: 'Mesh Mode', icon: '🔗', desc: 'Initial → Debate → Synthesis' },
      chain: { name: 'Chain Mode', icon: '⛓️', desc: 'Sequential refinement' },
      tree: { name: 'Tree Mode', icon: '🌳', desc: 'Delegation → Specialists → Synthesis' },
    };
    return modes[mode] || modes.star;
  };

  const getStageLabel = (stage) => {
    const labels = {
      perspectives: 'Council Perspectives',
      debate: 'Council Debate',
      delegation: 'Chairman Delegation',
      specialists: 'Specialist Responses',
      chain: 'Chain of Thought',
      synthesis: 'Final Synthesis',
    };
    return labels[stage] || stage;
  };

  const mode = getModeInfo(council?.interaction_mode);
  const councilPersonas = council?.persona_ids?.map(getPersonaById).filter(Boolean) || [];
  const chairmanPersona = getPersonaById(council?.chairman_id);

  if (!council) {
    return (
      <div className="council-view">
        <div className="loading-state">
          <div className="loading-spinner" />
          <span>Loading council...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="council-view">
      {/* Council Header */}
      <header className="council-header">
        <div className="header-left">
          <div className="header-icon-wrapper persona">
            <span className="header-icon">{mode.icon}</span>
          </div>
          <div className="header-info">
            {isRenaming ? (
              <input
                type="text"
                className="header-rename-input"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={handleRenameSubmit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRenameSubmit();
                  if (e.key === 'Escape') setIsRenaming(false);
                }}
                autoFocus
              />
            ) : (
              <h1 className="header-title">{council?.name || 'Council Session'}</h1>
            )}
            <div className="header-meta">
              <span className="meta-mode">{mode.name}</span>
              <span className="meta-dot">·</span>
              <span className="meta-personas">{councilPersonas.length} personas</span>
            </div>
          </div>
        </div>
        <div className="header-right">
          <div className="council-members">
            {councilPersonas.slice(0, 5).map((persona) => (
              <div
                key={persona.id}
                className={`member-avatar ${persona.id === council?.chairman_id ? 'chairman' : ''}`}
                title={`${persona.name}${persona.id === council?.chairman_id ? ' (Chairman)' : ''}`}
              >
                <span>{persona.icon}</span>
                {persona.id === council?.chairman_id && <span className="crown-badge">👑</span>}
              </div>
            ))}
            {councilPersonas.length > 5 && (
              <div className="member-avatar more">+{councilPersonas.length - 5}</div>
            )}
          </div>
          <div className="header-actions" ref={actionsRef}>
            <button 
              className="action-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowActions(!showActions);
              }}
              title="More options"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="6" r="2"/>
                <circle cx="12" cy="12" r="2"/>
                <circle cx="12" cy="18" r="2"/>
              </svg>
            </button>
            {showActions && (
              <div className="actions-dropdown">
                <button onClick={() => {
                  setRenameValue(council.name || '');
                  setIsRenaming(true);
                  setShowActions(false);
                }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  <span>Rename</span>
                </button>
                <div className="dropdown-divider" />
                <button className="danger" onClick={() => {
                  setShowActions(false);
                  onDelete?.();
                }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="messages-container">
        {(!council?.messages || council.messages.length === 0) ? (
          <div className="empty-council">
            <div className="empty-visual">
              <div className="visual-ring" />
              <div className="visual-icon">🏛️</div>
            </div>
            <h2>Council is Ready</h2>
            <p>Pose a question to begin the deliberation</p>
            
            <div className="council-preview">
              <div className="preview-section">
                <div className="preview-label">Your Council</div>
                <div className="preview-members">
                  {councilPersonas.map((p) => (
                    <div key={p.id} className={`preview-member ${p.id === council?.chairman_id ? 'chairman' : ''}`}>
                      <span className="pm-icon">{p.icon}</span>
                      <div className="pm-info">
                        <span className="pm-name">{p.name}</span>
                        <span className="pm-title">{p.title}</span>
                      </div>
                      {p.id === council?.chairman_id && <span className="pm-crown">👑</span>}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="preview-section">
                <div className="preview-label">{mode.icon} {mode.name} Workflow</div>
                <ModeVisualizer mode={council?.interaction_mode} />
              </div>
            </div>
          </div>
        ) : (
          council.messages.map((msg, index) => (
            <div key={index} className="message-block">
              {msg.role === 'user' ? (
                <div className="user-message">
                  <div className="message-avatar user">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  <div className="message-content">
                    <div className="message-sender">You</div>
                    <div className="message-body">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="council-response">
                  <div className="message-avatar council">
                    <span>🏛️</span>
                  </div>
                  <div className="message-content">
                    <div className="response-header">
                      <span className="message-sender">Council Response</span>
                      {msg.loading && (
                        <span className="loading-stage">
                          <div className="stage-spinner" />
                          {msg.currentStage ? getStageLabel(msg.currentStage) : 'Deliberating...'}
                        </span>
                      )}
                    </div>

                    {/* Perspectives / Stage 1 */}
                    {msg.stages?.perspectives && (
                      <CouncilStage
                        title="Council Perspectives"
                        icon="🎭"
                        responses={msg.stages.perspectives}
                        personas={personas}
                      />
                    )}

                    {/* Debate (Mesh mode) */}
                    {msg.stages?.debate && (
                      <CouncilStage
                        title="Council Debate"
                        icon="⚔️"
                        responses={msg.stages.debate}
                        personas={personas}
                        isDebate
                      />
                    )}

                    {/* Delegation (Tree mode) */}
                    {msg.stages?.delegation && (
                      <div className="stage-block delegation">
                        <div className="stage-header">
                          <span className="stage-icon">📋</span>
                          <span className="stage-title">Chairman's Delegation</span>
                        </div>
                        <div className="delegation-content">
                          <div className="persona-badge">
                            <span className="pb-icon">{msg.stages.delegation.persona_icon}</span>
                            <span className="pb-name">{msg.stages.delegation.persona_name}</span>
                            <span className="pb-role">Chairman</span>
                          </div>
                          <div className="markdown-content">
                            <ReactMarkdown>{msg.stages.delegation.response}</ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Specialists (Tree mode) */}
                    {msg.stages?.specialists && (
                      <CouncilStage
                        title="Specialist Responses"
                        icon="🔬"
                        responses={msg.stages.specialists}
                        personas={personas}
                      />
                    )}

                    {/* Chain (Chain mode) */}
                    {msg.stages?.chain && (
                      <div className="stage-block chain">
                        <div className="stage-header">
                          <span className="stage-icon">⛓️</span>
                          <span className="stage-title">Chain of Refinement</span>
                        </div>
                        <div className="chain-content">
                          {msg.stages.chain.map((item, idx) => (
                            <div key={idx} className="chain-step">
                              <div className="chain-connector">
                                <div className="chain-number">{idx + 1}</div>
                                {idx < msg.stages.chain.length - 1 && <div className="chain-line" />}
                              </div>
                              <div className="chain-response">
                                <div className="persona-badge">
                                  <span className="pb-icon">{item.persona_icon}</span>
                                  <span className="pb-name">{item.persona_name}</span>
                                </div>
                                <div className="markdown-content">
                                  <ReactMarkdown>{item.response}</ReactMarkdown>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Synthesis */}
                    {msg.stages?.synthesis && (
                      <div className="stage-block synthesis">
                        <div className="stage-header">
                          <span className="stage-icon">✨</span>
                          <span className="stage-title">Final Synthesis</span>
                          <span className="chairman-tag">
                            <span className="ct-icon">{msg.stages.synthesis.persona_icon}</span>
                            {msg.stages.synthesis.persona_name}
                            <span className="crown-small">👑</span>
                          </span>
                        </div>
                        <div className="synthesis-content">
                          <div className="markdown-content">
                            <ReactMarkdown>{msg.stages.synthesis.response}</ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}

        {isLoading && !council?.messages?.some(m => m.loading) && (
          <div className="loading-indicator">
            <div className="loading-spinner" />
            <span>Consulting the council...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="input-container">
        <form className="input-form" onSubmit={handleSubmit}>
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="message-input"
              placeholder="Ask your question to the council..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
            />
            <div className="input-actions">
              <span className="input-hint">↵ to send, Shift + ↵ for new line</span>
              <button
                type="submit"
                className="send-button"
                disabled={!input.trim() || isLoading}
              >
                {isLoading ? (
                  <div className="btn-spinner" />
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </form>
        <p className="input-disclaimer">
          Persona Council can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}

// Sub-component for displaying council perspectives
function CouncilStage({ title, icon, responses, personas, isDebate = false }) {
  const [expandedIndex, setExpandedIndex] = useState(0);

  const getPersonaById = (id) => {
    return personas.personas?.find(p => p.id === id);
  };

  if (!responses || responses.length === 0) return null;

  return (
    <div className={`stage-block perspectives ${isDebate ? 'debate' : ''}`}>
      <div className="stage-header">
        <span className="stage-icon">{icon}</span>
        <span className="stage-title">{title}</span>
        <span className="response-count">{responses.length} responses</span>
      </div>

      <div className="perspectives-tabs">
        {responses.map((resp, idx) => (
          <button
            key={idx}
            className={`perspective-tab ${expandedIndex === idx ? 'active' : ''}`}
            onClick={() => setExpandedIndex(idx)}
          >
            <span className="tab-icon">{resp.persona_icon}</span>
            <span className="tab-name">{resp.persona_name?.split('-')[0] || 'Unknown'}</span>
          </button>
        ))}
      </div>

      <div className="perspective-content">
        <div className="perspective-header">
          <div className="persona-badge large">
            <span className="pb-icon">{responses[expandedIndex].persona_icon}</span>
            <div className="pb-info">
              <span className="pb-name">{responses[expandedIndex].persona_name}</span>
            </div>
          </div>
        </div>
        <div className="markdown-content">
          <ReactMarkdown>{responses[expandedIndex].response}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
