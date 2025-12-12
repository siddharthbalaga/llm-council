import { useState, useRef, useEffect } from 'react';
import { InlineRename } from './ConfirmModal';
import './Sidebar.css';

export default function Sidebar({
  llmConversations,
  personaCouncils,
  currentItem,
  onSelectItem,
  onNewCouncil,
  onRenameItem,
  onDeleteItem,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingItem, setRenamingItem] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [expandedSections, setExpandedSections] = useState({ llm: true, persona: true });
  const contextMenuRef = useRef(null);

  // Close context menu on outside click
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getModeIcon = (mode) => {
    const icons = { star: '⭐', mesh: '🔗', chain: '⛓️', tree: '🌳' };
    return icons[mode] || '🎭';
  };

  const isActive = (type, id) => {
    return currentItem?.type === type && currentItem?.id === id;
  };

  const handleContextMenu = (e, type, item) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type,
      item,
    });
  };

  const handleRename = () => {
    if (contextMenu) {
      setRenamingItem({ type: contextMenu.type, id: contextMenu.item.id });
      setContextMenu(null);
    }
  };

  const handleDelete = () => {
    if (contextMenu && onDeleteItem) {
      onDeleteItem(contextMenu.type, contextMenu.item.id, contextMenu.item.title || contextMenu.item.name);
      setContextMenu(null);
    }
  };

  const handleSaveRename = (type, id, newName) => {
    if (onRenameItem) {
      onRenameItem(type, id, newName);
    }
    setRenamingItem(null);
  };

  const filteredLLM = llmConversations?.filter(conv => 
    !searchQuery || (conv.title || 'New LLM Council').toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const filteredPersona = personaCouncils?.filter(council =>
    !searchQuery || (council.name || 'New Persona Council').toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="logo" onClick={() => setCollapsed(!collapsed)}>
          <div className="logo-mark">
            <span className="logo-icon">🧠</span>
          </div>
          {!collapsed && <span className="logo-text">LLMSCouncil</span>}
        </div>
        {!collapsed && (
          <button 
            className="collapse-btn" 
            onClick={() => setCollapsed(true)}
            title="Collapse sidebar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 19l-7-7 7-7M18 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>

      {/* New Council Button */}
      {!collapsed && (
        <div className="sidebar-new">
          <button className="new-council-btn" onClick={() => onNewCouncil(null)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>New Council</span>
          </button>
        </div>
      )}

      {/* Search */}
      {!collapsed && (
        <div className="sidebar-search">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search councils..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
        </div>
      )}

      {/* Content */}
      <div className="sidebar-content">
        {/* LLM Councils Section */}
        <div className="section">
          <button 
            className="section-header"
            onClick={() => toggleSection('llm')}
          >
            <div className="section-header-left">
              <svg 
                className={`section-chevron ${expandedSections.llm ? 'expanded' : ''}`}
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {!collapsed && (
                <>
                  <span className="section-icon">🤖</span>
                  <span className="section-title">LLM Councils</span>
                </>
              )}
            </div>
            {!collapsed && (
              <span className="section-count">{llmConversations?.length || 0}</span>
            )}
          </button>
          
          {expandedSections.llm && (
            <div className="item-list">
              {filteredLLM.length === 0 ? (
                !collapsed && (
                  <div className="empty-section">
                    {searchQuery ? 'No matching councils' : 'No LLM councils yet'}
                  </div>
                )
              ) : (
                filteredLLM.map((conv) => (
                  <div
                    key={conv.id}
                    className={`list-item ${isActive('llm', conv.id) ? 'active' : ''}`}
                    onClick={() => onSelectItem('llm', conv.id)}
                    onContextMenu={(e) => handleContextMenu(e, 'llm', conv)}
                    title={collapsed ? (conv.title || 'New LLM Council') : undefined}
                  >
                    <span className="item-icon">🤖</span>
                    {!collapsed && (
                      <>
                        <div className="item-info">
                          {renamingItem?.type === 'llm' && renamingItem?.id === conv.id ? (
                            <InlineRename
                              value={conv.title || 'New LLM Council'}
                              onSave={(newName) => handleSaveRename('llm', conv.id, newName)}
                              onCancel={() => setRenamingItem(null)}
                            />
                          ) : (
                            <>
                              <div className="item-name">{conv.title || 'New LLM Council'}</div>
                              <div className="item-meta">
                                <span>{conv.message_count || 0} messages</span>
                                {conv.created_at && (
                                  <span className="meta-dot">·</span>
                                )}
                                {conv.created_at && (
                                  <span>{formatDate(conv.created_at)}</span>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                        <button 
                          className="item-menu-btn"
                          onClick={(e) => handleContextMenu(e, 'llm', conv)}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="6" r="2"/>
                            <circle cx="12" cy="12" r="2"/>
                            <circle cx="12" cy="18" r="2"/>
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Persona Councils Section */}
        <div className="section">
          <button 
            className="section-header"
            onClick={() => toggleSection('persona')}
          >
            <div className="section-header-left">
              <svg 
                className={`section-chevron ${expandedSections.persona ? 'expanded' : ''}`}
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {!collapsed && (
                <>
                  <span className="section-icon">🎭</span>
                  <span className="section-title">Persona Councils</span>
                </>
              )}
            </div>
            {!collapsed && (
              <span className="section-count">{personaCouncils?.length || 0}</span>
            )}
          </button>
          
          {expandedSections.persona && (
            <div className="item-list">
              {filteredPersona.length === 0 ? (
                !collapsed && (
                  <div className="empty-section">
                    {searchQuery ? 'No matching councils' : 'No persona councils yet'}
                  </div>
                )
              ) : (
                filteredPersona.map((council) => (
                  <div
                    key={council.id}
                    className={`list-item ${isActive('persona', council.id) ? 'active' : ''}`}
                    onClick={() => onSelectItem('persona', council.id)}
                    onContextMenu={(e) => handleContextMenu(e, 'persona', council)}
                    title={collapsed ? (council.name || 'New Persona Council') : undefined}
                  >
                    <span className="item-icon">{getModeIcon(council.interaction_mode)}</span>
                    {!collapsed && (
                      <>
                        <div className="item-info">
                          {renamingItem?.type === 'persona' && renamingItem?.id === council.id ? (
                            <InlineRename
                              value={council.name || 'New Persona Council'}
                              onSave={(newName) => handleSaveRename('persona', council.id, newName)}
                              onCancel={() => setRenamingItem(null)}
                            />
                          ) : (
                            <>
                              <div className="item-name">{council.name || 'New Persona Council'}</div>
                              <div className="item-meta">
                                <span>{council.persona_ids?.length || 0} personas</span>
                                {council.updated_at && (
                                  <span className="meta-dot">·</span>
                                )}
                                {council.updated_at && (
                                  <span>{formatDate(council.updated_at)}</span>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                        <button 
                          className="item-menu-btn"
                          onClick={(e) => handleContextMenu(e, 'persona', council)}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="6" r="2"/>
                            <circle cx="12" cy="12" r="2"/>
                            <circle cx="12" cy="18" r="2"/>
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      {!collapsed && (
        <div className="sidebar-footer">
          <div className="footer-content">
            <span className="footer-text">Collective Intelligence Platform</span>
            <div className="footer-links">
              <button className="footer-link" title="Settings">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="context-menu"
          style={{ 
            top: Math.min(contextMenu.y, window.innerHeight - 120),
            left: Math.min(contextMenu.x, window.innerWidth - 160),
          }}
          ref={contextMenuRef}
        >
          <button className="context-menu-item" onClick={handleRename}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            <span>Rename</span>
          </button>
          <div className="context-menu-divider" />
          <button className="context-menu-item danger" onClick={handleDelete}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
            <span>Delete</span>
          </button>
        </div>
      )}
    </aside>
  );
}
