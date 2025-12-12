import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LLMCouncilView from './components/LLMCouncilView';
import PersonaCouncilView from './components/PersonaCouncilView';
import NewCouncilModal from './components/NewCouncilModal';
import ConfirmModal from './components/ConfirmModal';
import { ToastProvider, useToast } from './components/Toast';
import { api } from './api';
import './App.css';

function AppContent() {
  // State
  const [councils, setCouncils] = useState([]);
  const [legacyConversations, setLegacyConversations] = useState([]);
  const [currentItem, setCurrentItem] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newCouncilType, setNewCouncilType] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Config data for persona councils
  const [personas, setPersonas] = useState({ personas: [], archetypes: [], real_people: [] });
  const [templates, setTemplates] = useState([]);
  const [modes, setModes] = useState([]);

  const toast = useToast();

  // Load initial data
  useEffect(() => {
    loadConfig();
    loadAllData();
  }, []);

  // Load current item when selected
  useEffect(() => {
    if (currentItem) {
      loadCurrentItem();
    }
  }, [currentItem?.id, currentItem?.type]);

  const loadConfig = async () => {
    try {
      const [personasData, templatesData, modesData] = await Promise.all([
        api.getPersonas(),
        api.getTemplates(),
        api.getModes(),
      ]);
      setPersonas(personasData);
      setTemplates(templatesData.templates);
      setModes(modesData.modes);
    } catch (error) {
      console.error('Failed to load config:', error);
      toast.error('Failed to load configuration');
    }
  };

  const loadAllData = async () => {
    try {
      const [councilsData, conversationsData] = await Promise.all([
        api.listCouncils(),
        api.listConversations(),
      ]);
      setCouncils(councilsData);
      setLegacyConversations(conversationsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const loadCurrentItem = async () => {
    if (!currentItem) return;
    try {
      if (currentItem.type === 'llm') {
        const data = await api.getConversation(currentItem.id);
        setCurrentData(data);
      } else {
        const data = await api.getCouncil(currentItem.id);
        setCurrentData(data);
      }
    } catch (error) {
      console.error('Failed to load item:', error);
      toast.error('Failed to load council data');
    }
  };

  const handleNewCouncil = (type) => {
    setNewCouncilType(type);
    setShowNewModal(true);
  };

  const handleCreateLLMCouncil = async () => {
    try {
      const newConv = await api.createConversation();
      setLegacyConversations([newConv, ...legacyConversations]);
      setCurrentItem({ type: 'llm', id: newConv.id });
      setShowNewModal(false);
      toast.success('LLM Council created');
    } catch (error) {
      console.error('Failed to create LLM council:', error);
      toast.error('Failed to create council');
    }
  };

  const handleCreatePersonaCouncil = async (config) => {
    try {
      const newCouncil = await api.createCouncil(config);
      setCouncils([newCouncil, ...councils]);
      setCurrentItem({ type: 'persona', id: newCouncil.id });
      setShowNewModal(false);
      toast.success('Persona Council created');
    } catch (error) {
      console.error('Failed to create persona council:', error);
      toast.error('Failed to create council');
    }
  };

  const handleSelectItem = (type, id) => {
    setCurrentItem({ type, id });
  };

  const handleRenameItem = async (type, id, newName) => {
    try {
      if (type === 'llm') {
        await api.updateConversation(id, { title: newName });
        setLegacyConversations(prev => 
          prev.map(c => c.id === id ? { ...c, title: newName } : c)
        );
        if (currentItem?.type === 'llm' && currentItem?.id === id) {
          setCurrentData(prev => ({ ...prev, title: newName }));
        }
      } else {
        await api.updateCouncil(id, { name: newName });
        setCouncils(prev => 
          prev.map(c => c.id === id ? { ...c, name: newName } : c)
        );
        if (currentItem?.type === 'persona' && currentItem?.id === id) {
          setCurrentData(prev => ({ ...prev, name: newName }));
        }
      }
      toast.success('Renamed successfully');
    } catch (error) {
      console.error('Failed to rename:', error);
      toast.error('Failed to rename');
    }
  };

  const handleDeleteItem = (type, id, name) => {
    setDeleteModal({ type, id, name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal) return;
    
    setIsDeleting(true);
    try {
      if (deleteModal.type === 'llm') {
        await api.deleteConversation(deleteModal.id);
        setLegacyConversations(prev => prev.filter(c => c.id !== deleteModal.id));
      } else {
        await api.deleteCouncil(deleteModal.id);
        setCouncils(prev => prev.filter(c => c.id !== deleteModal.id));
      }
      
      // Clear current if deleted
      if (currentItem?.type === deleteModal.type && currentItem?.id === deleteModal.id) {
        setCurrentItem(null);
        setCurrentData(null);
      }
      
      toast.success('Deleted successfully');
      setDeleteModal(null);
    } catch (error) {
      console.error('Failed to delete:', error);
      toast.error('Failed to delete');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSendLLMMessage = async (content) => {
    if (!currentItem || currentItem.type !== 'llm') return;

    setIsLoading(true);
    try {
      // Optimistically add user message
      setCurrentData((prev) => ({
        ...prev,
        messages: [...prev.messages, { role: 'user', content }],
      }));

      // Add loading assistant message
      const loadingMessage = {
        role: 'assistant',
        stage1: null,
        stage2: null,
        stage3: null,
        loading: { stage1: false, stage2: false, stage3: false },
      };
      setCurrentData((prev) => ({
        ...prev,
        messages: [...prev.messages, loadingMessage],
      }));

      // Stream the response
      await api.sendMessageStream(currentItem.id, content, (eventType, event) => {
        switch (eventType) {
          case 'stage1_start':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.loading.stage1 = true;
              return { ...prev, messages };
            });
            break;

          case 'stage1_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stage1 = event.data;
              lastMsg.loading.stage1 = false;
              return { ...prev, messages };
            });
            break;

          case 'stage2_start':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.loading.stage2 = true;
              return { ...prev, messages };
            });
            break;

          case 'stage2_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stage2 = event.data;
              lastMsg.metadata = event.metadata;
              lastMsg.loading.stage2 = false;
              return { ...prev, messages };
            });
            break;

          case 'stage3_start':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.loading.stage3 = true;
              return { ...prev, messages };
            });
            break;

          case 'stage3_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stage3 = event.data;
              lastMsg.loading.stage3 = false;
              return { ...prev, messages };
            });
            break;

          case 'title_complete':
            loadAllData();
            break;

          case 'complete':
            loadAllData();
            setIsLoading(false);
            break;

          case 'error':
            console.error('Stream error:', event.message);
            toast.error('Failed to get response');
            setIsLoading(false);
            break;
        }
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      setCurrentData((prev) => ({
        ...prev,
        messages: prev.messages.slice(0, -2),
      }));
      toast.error('Failed to send message');
      setIsLoading(false);
    }
  };

  const handleSendPersonaMessage = async (content) => {
    if (!currentItem || currentItem.type !== 'persona') return;

    setIsLoading(true);
    try {
      // Optimistically add user message
      setCurrentData((prev) => ({
        ...prev,
        messages: [...prev.messages, { role: 'user', content }],
      }));

      // Add loading council message
      const loadingMessage = {
        role: 'council',
        loading: true,
        stages: {},
      };
      setCurrentData((prev) => ({
        ...prev,
        messages: [...prev.messages, loadingMessage],
      }));

      // Stream the response
      await api.sendCouncilMessageStream(currentItem.id, content, (eventType, event) => {
        switch (eventType) {
          case 'stage_start':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.currentStage = event.stage;
              return { ...prev, messages };
            });
            break;

          case 'perspectives_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stages.perspectives = event.data;
              return { ...prev, messages };
            });
            break;

          case 'debate_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stages.debate = event.data;
              return { ...prev, messages };
            });
            break;

          case 'delegation_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stages.delegation = event.data;
              return { ...prev, messages };
            });
            break;

          case 'specialists_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stages.specialists = event.data;
              return { ...prev, messages };
            });
            break;

          case 'chain_response':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              if (!lastMsg.stages.chain) lastMsg.stages.chain = [];
              lastMsg.stages.chain.push(event.data);
              return { ...prev, messages };
            });
            break;

          case 'synthesis_complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.stages.synthesis = event.data;
              return { ...prev, messages };
            });
            break;

          case 'title_complete':
            loadAllData();
            setCurrentData((prev) => ({ ...prev, name: event.data.title }));
            break;

          case 'complete':
            setCurrentData((prev) => {
              const messages = [...prev.messages];
              const lastMsg = messages[messages.length - 1];
              lastMsg.loading = false;
              return { ...prev, messages };
            });
            loadAllData();
            setIsLoading(false);
            break;

          case 'error':
            console.error('Stream error:', event.message);
            toast.error('Failed to get response');
            setIsLoading(false);
            break;
        }
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      setCurrentData((prev) => ({
        ...prev,
        messages: prev.messages.slice(0, -1),
      }));
      toast.error('Failed to send message');
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar
        llmConversations={legacyConversations}
        personaCouncils={councils}
        currentItem={currentItem}
        onSelectItem={handleSelectItem}
        onNewCouncil={handleNewCouncil}
        onRenameItem={handleRenameItem}
        onDeleteItem={handleDeleteItem}
      />
      
      <main className="main-content">
        {!currentItem ? (
          <WelcomeScreen onNewCouncil={handleNewCouncil} />
        ) : currentItem.type === 'llm' ? (
          <LLMCouncilView
            conversation={currentData}
            onSendMessage={handleSendLLMMessage}
            isLoading={isLoading}
            onRename={(newName) => handleRenameItem('llm', currentItem.id, newName)}
            onDelete={() => handleDeleteItem('llm', currentItem.id, currentData?.title)}
          />
        ) : (
          <PersonaCouncilView
            council={currentData}
            personas={personas}
            onSendMessage={handleSendPersonaMessage}
            isLoading={isLoading}
            onRename={(newName) => handleRenameItem('persona', currentItem.id, newName)}
            onDelete={() => handleDeleteItem('persona', currentItem.id, currentData?.name)}
          />
        )}
      </main>

      {showNewModal && (
        <NewCouncilModal
          type={newCouncilType}
          personas={personas}
          templates={templates}
          modes={modes}
          onCreateLLM={handleCreateLLMCouncil}
          onCreatePersona={handleCreatePersonaCouncil}
          onClose={() => setShowNewModal(false)}
          onChangeType={setNewCouncilType}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteModal}
        title="Delete Council"
        message={`Are you sure you want to delete "${deleteModal?.name || 'this council'}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal(null)}
        isLoading={isDeleting}
      />
    </div>
  );
}

// Welcome Screen Component
function WelcomeScreen({ onNewCouncil }) {
  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <div className="welcome-hero">
          <div className="hero-badge">
            <span className="badge-icon">🧠</span>
            <span className="badge-text">LLMSCouncil</span>
          </div>
          <h1 className="hero-title">AI Meetings, Not AI Chats</h1>
          <p className="hero-subtitle">
            Don't ask one AI. Convene a council of minds.
          </p>
        </div>

        <div className="council-cards">
          <div className="council-card llm" onClick={() => onNewCouncil('llm')}>
            <div className="card-glow" />
            <div className="card-header">
              <span className="card-icon">🤖</span>
              <div className="card-badge">3-Stage Process</div>
            </div>
            <h3>LLM Council</h3>
            <p>
              Multiple AI models respond independently, review each other anonymously, 
              and the highest-ranked model synthesizes the final answer.
            </p>
            <div className="card-flow">
              <div className="flow-step">
                <span className="step-num">1</span>
                <span className="step-text">First Opinions</span>
              </div>
              <svg className="flow-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div className="flow-step">
                <span className="step-num">2</span>
                <span className="step-text">Peer Review</span>
              </div>
              <svg className="flow-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div className="flow-step">
                <span className="step-num">3</span>
                <span className="step-text">Synthesis</span>
              </div>
            </div>
            <div className="card-models">
              <span>GPT-4</span>
              <span>Claude</span>
              <span>Gemini</span>
              <span>Grok</span>
            </div>
            <button className="card-cta">
              <span>Start LLM Council</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          <div className="council-card persona" onClick={() => onNewCouncil('persona')}>
            <div className="card-glow" />
            <div className="card-header">
              <span className="card-icon">🎭</span>
              <div className="card-badge">Customizable</div>
            </div>
            <h3>Persona Council</h3>
            <p>
              Assemble AI personas inspired by great thinkers or archetypal roles 
              to debate your question with different interaction modes.
            </p>
            <div className="card-personas">
              <div className="persona-preview">🏛️ Socrates</div>
              <div className="persona-preview">🍎 Steve Jobs</div>
              <div className="persona-preview">💰 Warren Buffett</div>
              <div className="persona-preview more">+12</div>
            </div>
            <div className="card-modes">
              <div className="mode-chip">⭐ Star</div>
              <div className="mode-chip">🔗 Mesh</div>
              <div className="mode-chip">⛓️ Chain</div>
              <div className="mode-chip">🌳 Tree</div>
            </div>
            <button className="card-cta">
              <span>Start Persona Council</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="welcome-footer">
          <p>Collective intelligence beats individual answers</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
