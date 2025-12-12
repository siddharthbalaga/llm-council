import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { HelpIcon } from './Tooltip';
import WorkflowDiagram from './WorkflowDiagram';
import './LLMCouncilView.css';

export default function LLMCouncilView({ conversation, onSendMessage, isLoading, onRename, onDelete }) {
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
  }, [conversation?.messages]);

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

  const getModelShortName = (model) => {
    if (!model) return 'Unknown';
    const parts = model.split('/');
    return parts[parts.length - 1] || model;
  };

  if (!conversation) {
    return (
      <div className="llm-council-view">
        <div className="loading-state">
          <div className="loading-spinner" />
          <span>Loading council...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="llm-council-view">
      {/* Header */}
      <header className="council-header">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <span className="header-icon">🤖</span>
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
              <h1 className="header-title">{conversation.title || 'LLM Council'}</h1>
            )}
            <span className="header-subtitle">Multiple AI models deliberating together</span>
          </div>
        </div>
        <div className="header-right">
          <div className="header-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
            <span>3-Stage Process</span>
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
                  setRenameValue(conversation.title || '');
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
        {(!conversation.messages || conversation.messages.length === 0) ? (
          <div className="empty-state">
            <div className="empty-visual">
              <div className="visual-ring" />
              <div className="visual-icon">🏛️</div>
            </div>
            <h2>Your LLM Council Awaits</h2>
            <p>Ask a question and multiple AI models will deliberate together</p>
            <div className="process-preview">
              <div className="process-step">
                <div className="step-header-row">
                  <div className="step-num">1</div>
                  <span className="step-label">First Opinions</span>
                </div>
                <span className="step-desc">Each model responds independently</span>
              </div>
              <div className="process-connector">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="process-step">
                <div className="step-header-row">
                  <div className="step-num">2</div>
                  <span className="step-label">Peer Review</span>
                </div>
                <span className="step-desc">Anonymous ranking & critique</span>
              </div>
              <div className="process-connector">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="process-step">
                <div className="step-header-row">
                  <div className="step-num">3</div>
                  <span className="step-label">Final Synthesis</span>
                </div>
                <span className="step-desc">Chairman compiles best answer</span>
              </div>
            </div>
          </div>
        ) : (
          conversation.messages.map((msg, index) => (
            <div key={index} className="message-block">
              {msg.role === 'user' ? (
                <UserMessage content={msg.content} />
              ) : (
                <AssistantMessage msg={msg} getModelShortName={getModelShortName} />
              )}
            </div>
          ))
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
              placeholder="Ask your question to the LLM Council..."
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
          LLM Council can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}

function UserMessage({ content }) {
  return (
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
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function AssistantMessage({ msg, getModelShortName }) {
  const [activeStage, setActiveStage] = useState(1);
  const [activeTab, setActiveTab] = useState(0);

  // Auto-advance to latest completed stage
  useEffect(() => {
    if (msg.stage3) setActiveStage(3);
    else if (msg.stage2) setActiveStage(2);
    else if (msg.stage1) setActiveStage(1);
  }, [msg.stage1, msg.stage2, msg.stage3]);

  const isStageLoading = (stage) => msg.loading?.[`stage${stage}`];
  const isStageComplete = (stage) => {
    if (stage === 1) return msg.stage1 && msg.stage1.length > 0;
    if (stage === 2) return msg.stage2 && msg.stage2.length > 0;
    if (stage === 3) return msg.stage3 && msg.stage3.response;
    return false;
  };

  return (
    <div className="assistant-message">
      <div className="message-avatar council">
        <span>🤖</span>
      </div>
      <div className="message-content">
        <div className="message-sender">LLM Council</div>
        
        {/* Stage Tabs */}
        <div className="stage-tabs">
          {[1, 2, 3].map((stage) => (
            <button
              key={stage}
              className={`stage-tab ${activeStage === stage ? 'active' : ''} ${isStageComplete(stage) ? 'complete' : ''} ${isStageLoading(stage) ? 'loading' : ''}`}
              onClick={() => setActiveStage(stage)}
              disabled={!isStageComplete(stage) && !isStageLoading(stage)}
            >
              {isStageLoading(stage) && <div className="tab-spinner" />}
              <span className="tab-num">{stage}</span>
              <span className="tab-label">
                {stage === 1 ? 'First Opinions' : stage === 2 ? 'Peer Review' : 'Final Answer'}
              </span>
              {isStageComplete(stage) && (
                <svg className="tab-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          ))}
        </div>

        {/* Stage Content */}
        <div className="stage-content">
          {/* Stage 1: First Opinions */}
          {activeStage === 1 && (
            <div className="stage-panel">
              {isStageLoading(1) ? (
                <div className="loading-panel">
                  <div className="loading-spinner" />
                  <span>Collecting responses from all models...</span>
                </div>
              ) : msg.stage1 ? (
                <>
                  <div className="model-tabs">
                    {msg.stage1.map((resp, idx) => (
                      <button
                        key={idx}
                        className={`model-tab ${activeTab === idx ? 'active' : ''}`}
                        onClick={() => setActiveTab(idx)}
                      >
                        {getModelShortName(resp.model)}
                      </button>
                    ))}
                  </div>
                  <div className="model-response">
                    <div className="model-header">
                      <span className="model-badge">{msg.stage1[activeTab]?.model}</span>
                    </div>
                    <div className="response-content markdown-content">
                      <ReactMarkdown>{msg.stage1[activeTab]?.response}</ReactMarkdown>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* Stage 2: Peer Review */}
          {activeStage === 2 && (
            <div className="stage-panel">
              {isStageLoading(2) ? (
                <div className="loading-panel">
                  <div className="loading-spinner" />
                  <span>Models are reviewing each other anonymously...</span>
                </div>
              ) : msg.stage2 ? (
                <>
                  {msg.metadata?.aggregate_rankings && (
                    <div className="aggregate-rankings">
                      <div className="rankings-header">
                        <span className="rankings-icon">🏆</span>
                        <div>
                          <h4>Aggregate Rankings</h4>
                          <p>Combined peer rankings from all models (lower = better)</p>
                        </div>
                      </div>
                      <div className="rankings-list">
                        {msg.metadata.aggregate_rankings.map((agg, idx) => (
                          <div key={idx} className={`ranking-item rank-${idx + 1}`}>
                            <span className="rank-position">#{idx + 1}</span>
                            <span className="rank-model">{getModelShortName(agg.model)}</span>
                            <div className="rank-stats">
                              <span className="rank-score">Avg: {agg.average_rank.toFixed(2)}</span>
                              <span className="rank-votes">{agg.rankings_count} votes</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="reviews-section">
                    <h4>📝 Individual Reviews</h4>
                    <div className="model-tabs">
                      {msg.stage2.map((rank, idx) => (
                        <button
                          key={idx}
                          className={`model-tab ${activeTab === idx ? 'active' : ''}`}
                          onClick={() => setActiveTab(idx)}
                        >
                          {getModelShortName(rank.model)}
                        </button>
                      ))}
                    </div>
                    <div className="review-content">
                      <div className="model-header">
                        <span className="model-badge">{msg.stage2[activeTab]?.model}'s Review</span>
                      </div>
                      <div className="response-content markdown-content">
                        <ReactMarkdown>
                          {deAnonymizeText(msg.stage2[activeTab]?.ranking, msg.metadata?.label_to_model, getModelShortName)}
                        </ReactMarkdown>
                      </div>
                      {msg.stage2[activeTab]?.parsed_ranking?.length > 0 && (
                        <div className="parsed-ranking">
                          <strong>Final Ranking:</strong>
                          <ol>
                            {msg.stage2[activeTab].parsed_ranking.map((label, i) => (
                              <li key={i}>
                                {msg.metadata?.label_to_model?.[label] 
                                  ? getModelShortName(msg.metadata.label_to_model[label])
                                  : label}
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* Stage 3: Final Answer */}
          {activeStage === 3 && (
            <div className="stage-panel">
              {isStageLoading(3) ? (
                <div className="loading-panel">
                  <div className="loading-spinner" />
                  <span>Chairman is synthesizing the final answer...</span>
                </div>
              ) : msg.stage3 ? (
                <div className="final-answer">
                  <div className="chairman-header">
                    <span className="chairman-crown">👑</span>
                    <div className="chairman-info">
                      <span className="chairman-label">Chairman</span>
                      <span className="chairman-model">{getModelShortName(msg.stage3.model)}</span>
                    </div>
                  </div>
                  <div className="final-content markdown-content">
                    <ReactMarkdown>{msg.stage3.response}</ReactMarkdown>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper function to de-anonymize text
function deAnonymizeText(text, labelToModel, getModelShortName) {
  if (!text || !labelToModel) return text;
  let result = text;
  Object.entries(labelToModel).forEach(([label, model]) => {
    const shortName = getModelShortName(model);
    result = result.replace(new RegExp(label, 'g'), `**${shortName}**`);
  });
  return result;
}
