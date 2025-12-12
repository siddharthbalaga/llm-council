/**
 * API client for the LLMSCouncil backend.
 */

const API_BASE = 'http://localhost:8001';

export const api = {
  // =============================================================================
  // PERSONAS
  // =============================================================================
  
  /**
   * Get all available personas.
   */
  async getPersonas() {
    const response = await fetch(`${API_BASE}/api/personas`);
    if (!response.ok) throw new Error('Failed to fetch personas');
    return response.json();
  },

  /**
   * Get a specific persona.
   */
  async getPersona(personaId) {
    const response = await fetch(`${API_BASE}/api/personas/${personaId}`);
    if (!response.ok) throw new Error('Failed to fetch persona');
    return response.json();
  },

  // =============================================================================
  // COUNCIL TEMPLATES
  // =============================================================================
  
  /**
   * Get all council templates.
   */
  async getTemplates() {
    const response = await fetch(`${API_BASE}/api/templates`);
    if (!response.ok) throw new Error('Failed to fetch templates');
    return response.json();
  },

  /**
   * Get a specific template.
   */
  async getTemplate(templateId) {
    const response = await fetch(`${API_BASE}/api/templates/${templateId}`);
    if (!response.ok) throw new Error('Failed to fetch template');
    return response.json();
  },

  // =============================================================================
  // INTERACTION MODES
  // =============================================================================
  
  /**
   * Get all interaction modes.
   */
  async getModes() {
    const response = await fetch(`${API_BASE}/api/modes`);
    if (!response.ok) throw new Error('Failed to fetch modes');
    return response.json();
  },

  // =============================================================================
  // COUNCILS (Persona Councils)
  // =============================================================================
  
  /**
   * List all councils.
   */
  async listCouncils() {
    const response = await fetch(`${API_BASE}/api/councils`);
    if (!response.ok) throw new Error('Failed to list councils');
    return response.json();
  },

  /**
   * Create a new council.
   */
  async createCouncil(config) {
    const response = await fetch(`${API_BASE}/api/councils`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!response.ok) throw new Error('Failed to create council');
    return response.json();
  },

  /**
   * Get a specific council.
   */
  async getCouncil(councilId) {
    const response = await fetch(`${API_BASE}/api/councils/${councilId}`);
    if (!response.ok) throw new Error('Failed to get council');
    return response.json();
  },

  /**
   * Update a council (rename, etc).
   */
  async updateCouncil(councilId, updates) {
    const response = await fetch(`${API_BASE}/api/councils/${councilId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!response.ok) throw new Error('Failed to update council');
    return response.json();
  },

  /**
   * Delete a council.
   */
  async deleteCouncil(councilId) {
    const response = await fetch(`${API_BASE}/api/councils/${councilId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete council');
    return response.json();
  },

  /**
   * Send a message to a council.
   */
  async sendCouncilMessage(councilId, content) {
    const response = await fetch(`${API_BASE}/api/councils/${councilId}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (!response.ok) throw new Error('Failed to send message');
    return response.json();
  },

  /**
   * Send a message to a council with streaming.
   */
  async sendCouncilMessageStream(councilId, content, onEvent) {
    const response = await fetch(
      `${API_BASE}/api/councils/${councilId}/message/stream`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      }
    );

    if (!response.ok) throw new Error('Failed to send message');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event = JSON.parse(line.slice(6));
            onEvent(event.type, event);
          } catch (e) {
            console.error('Failed to parse SSE event:', e);
          }
        }
      }
    }
  },

  // =============================================================================
  // LLM CONVERSATIONS (Legacy - Original 3-stage process)
  // =============================================================================
  
  /**
   * List all conversations.
   */
  async listConversations() {
    const response = await fetch(`${API_BASE}/api/conversations`);
    if (!response.ok) throw new Error('Failed to list conversations');
    return response.json();
  },

  /**
   * Create a new conversation.
   */
  async createConversation() {
    const response = await fetch(`${API_BASE}/api/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (!response.ok) throw new Error('Failed to create conversation');
    return response.json();
  },

  /**
   * Get a specific conversation.
   */
  async getConversation(conversationId) {
    const response = await fetch(`${API_BASE}/api/conversations/${conversationId}`);
    if (!response.ok) throw new Error('Failed to get conversation');
    return response.json();
  },

  /**
   * Update a conversation (rename, etc).
   */
  async updateConversation(conversationId, updates) {
    const response = await fetch(`${API_BASE}/api/conversations/${conversationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!response.ok) throw new Error('Failed to update conversation');
    return response.json();
  },

  /**
   * Delete a conversation.
   */
  async deleteConversation(conversationId) {
    const response = await fetch(`${API_BASE}/api/conversations/${conversationId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete conversation');
    return response.json();
  },

  /**
   * Send a message to a conversation.
   */
  async sendMessage(conversationId, content) {
    const response = await fetch(
      `${API_BASE}/api/conversations/${conversationId}/message`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      }
    );
    if (!response.ok) throw new Error('Failed to send message');
    return response.json();
  },

  /**
   * Send a message with streaming.
   */
  async sendMessageStream(conversationId, content, onEvent) {
    const response = await fetch(
      `${API_BASE}/api/conversations/${conversationId}/message/stream`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      }
    );

    if (!response.ok) throw new Error('Failed to send message');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event = JSON.parse(line.slice(6));
            onEvent(event.type, event);
          } catch (e) {
            console.error('Failed to parse SSE event:', e);
          }
        }
      }
    }
  },
};
