"""JSON-based storage for LLMSCouncil."""

import json
import os
from datetime import datetime
from typing import List, Dict, Any, Optional
from pathlib import Path
from .config import DATA_DIR, COUNCILS_DIR


def ensure_data_dir():
    """Ensure the data directories exist."""
    Path(DATA_DIR).mkdir(parents=True, exist_ok=True)
    Path(COUNCILS_DIR).mkdir(parents=True, exist_ok=True)


def get_conversation_path(conversation_id: str) -> str:
    """Get the file path for a conversation."""
    return os.path.join(DATA_DIR, f"{conversation_id}.json")


def get_council_path(council_id: str) -> str:
    """Get the file path for a council."""
    return os.path.join(COUNCILS_DIR, f"{council_id}.json")


# =============================================================================
# COUNCIL STORAGE (New)
# =============================================================================

def create_council(
    council_id: str,
    template_id: str,
    name: str,
    persona_ids: List[str],
    chairman_id: str,
    interaction_mode: str,
    model: str = None,
) -> Dict[str, Any]:
    """
    Create a new council session.
    
    Args:
        council_id: Unique identifier for the council
        template_id: Council template ID (startup, history, etc.)
        name: Display name for the council
        persona_ids: List of persona IDs in the council
        chairman_id: ID of the chairman persona
        interaction_mode: star, mesh, chain, or tree
        model: Model to use for queries
        
    Returns:
        New council dict
    """
    ensure_data_dir()
    
    council = {
        "id": council_id,
        "template_id": template_id,
        "name": name,
        "persona_ids": persona_ids,
        "chairman_id": chairman_id,
        "interaction_mode": interaction_mode,
        "model": model,
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat(),
        "messages": [],
    }
    
    path = get_council_path(council_id)
    with open(path, 'w') as f:
        json.dump(council, f, indent=2)
    
    return council


def get_council(council_id: str) -> Optional[Dict[str, Any]]:
    """Load a council from storage."""
    path = get_council_path(council_id)
    
    if not os.path.exists(path):
        return None
    
    with open(path, 'r') as f:
        return json.load(f)


def save_council(council: Dict[str, Any]):
    """Save a council to storage."""
    ensure_data_dir()
    
    council["updated_at"] = datetime.utcnow().isoformat()
    path = get_council_path(council['id'])
    with open(path, 'w') as f:
        json.dump(council, f, indent=2)


def list_councils() -> List[Dict[str, Any]]:
    """List all councils (metadata only)."""
    ensure_data_dir()
    
    councils = []
    if not os.path.exists(COUNCILS_DIR):
        return councils
        
    for filename in os.listdir(COUNCILS_DIR):
        if filename.endswith('.json'):
            path = os.path.join(COUNCILS_DIR, filename)
            with open(path, 'r') as f:
                data = json.load(f)
                councils.append({
                    "id": data["id"],
                    "template_id": data.get("template_id"),
                    "name": data.get("name", "Untitled Council"),
                    "persona_ids": data.get("persona_ids", []),
                    "chairman_id": data.get("chairman_id"),
                    "interaction_mode": data.get("interaction_mode", "star"),
                    "created_at": data["created_at"],
                    "updated_at": data.get("updated_at", data["created_at"]),
                    "message_count": len(data.get("messages", [])),
                })
    
    # Sort by update time, newest first
    councils.sort(key=lambda x: x["updated_at"], reverse=True)
    return councils


def delete_council(council_id: str) -> bool:
    """Delete a council."""
    path = get_council_path(council_id)
    if os.path.exists(path):
        os.remove(path)
        return True
    return False


def add_council_message(
    council_id: str,
    role: str,
    content: str = None,
    council_response: Dict[str, Any] = None,
):
    """
    Add a message to a council.
    
    Args:
        council_id: Council identifier
        role: 'user' or 'council'
        content: Message content (for user messages)
        council_response: Full council response (for council messages)
    """
    council = get_council(council_id)
    if council is None:
        raise ValueError(f"Council {council_id} not found")
    
    message = {
        "role": role,
        "timestamp": datetime.utcnow().isoformat(),
    }
    
    if role == "user":
        message["content"] = content
    elif role == "council":
        message["response"] = council_response
    
    council["messages"].append(message)
    save_council(council)


def update_council_name(council_id: str, name: str):
    """Update the name of a council."""
    council = get_council(council_id)
    if council is None:
        raise ValueError(f"Council {council_id} not found")
    
    council["name"] = name
    save_council(council)


# =============================================================================
# LEGACY CONVERSATION STORAGE
# =============================================================================

def create_conversation(conversation_id: str) -> Dict[str, Any]:
    """Create a new conversation. (Legacy)"""
    ensure_data_dir()
    
    conversation = {
        "id": conversation_id,
        "created_at": datetime.utcnow().isoformat(),
        "title": "New Conversation",
        "messages": []
    }
    
    path = get_conversation_path(conversation_id)
    with open(path, 'w') as f:
        json.dump(conversation, f, indent=2)
    
    return conversation


def get_conversation(conversation_id: str) -> Optional[Dict[str, Any]]:
    """Load a conversation from storage. (Legacy)"""
    path = get_conversation_path(conversation_id)
    
    if not os.path.exists(path):
        return None
    
    with open(path, 'r') as f:
        return json.load(f)


def save_conversation(conversation: Dict[str, Any]):
    """Save a conversation to storage. (Legacy)"""
    ensure_data_dir()
    
    path = get_conversation_path(conversation['id'])
    with open(path, 'w') as f:
        json.dump(conversation, f, indent=2)


def list_conversations() -> List[Dict[str, Any]]:
    """List all conversations (metadata only). (Legacy)"""
    ensure_data_dir()
    
    conversations = []
    for filename in os.listdir(DATA_DIR):
        if filename.endswith('.json'):
            path = os.path.join(DATA_DIR, filename)
            with open(path, 'r') as f:
                data = json.load(f)
                conversations.append({
                    "id": data["id"],
                    "created_at": data["created_at"],
                    "title": data.get("title", "New Conversation"),
                    "message_count": len(data["messages"])
                })
    
    conversations.sort(key=lambda x: x["created_at"], reverse=True)
    return conversations


def add_user_message(conversation_id: str, content: str):
    """Add a user message to a conversation. (Legacy)"""
    conversation = get_conversation(conversation_id)
    if conversation is None:
        raise ValueError(f"Conversation {conversation_id} not found")
    
    conversation["messages"].append({
        "role": "user",
        "content": content
    })
    
    save_conversation(conversation)


def add_assistant_message(
    conversation_id: str,
    stage1: List[Dict[str, Any]],
    stage2: List[Dict[str, Any]],
    stage3: Dict[str, Any]
):
    """Add an assistant message with all 3 stages. (Legacy)"""
    conversation = get_conversation(conversation_id)
    if conversation is None:
        raise ValueError(f"Conversation {conversation_id} not found")
    
    conversation["messages"].append({
        "role": "assistant",
        "stage1": stage1,
        "stage2": stage2,
        "stage3": stage3
    })
    
    save_conversation(conversation)


def update_conversation_title(conversation_id: str, title: str):
    """Update the title of a conversation. (Legacy)"""
    conversation = get_conversation(conversation_id)
    if conversation is None:
        raise ValueError(f"Conversation {conversation_id} not found")
    
    conversation["title"] = title
    save_conversation(conversation)


def delete_conversation(conversation_id: str) -> bool:
    """Delete a conversation. (Legacy)"""
    path = get_conversation_path(conversation_id)
    if os.path.exists(path):
        os.remove(path)
        return True
    return False
