"""Configuration for the LLMSCouncil platform."""

import os
from dotenv import load_dotenv

load_dotenv()

# OpenRouter API key
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

# Default model for persona queries
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "anthropic/claude-sonnet-4")

# Legacy: Council members - list of OpenRouter model identifiers
COUNCIL_MODELS = [
    "openai/gpt-4.1",
    "google/gemini-2.5-pro-preview-06-05",
    "anthropic/claude-sonnet-4",
    "x-ai/grok-3",
]

# Legacy: Chairman model - synthesizes final response
CHAIRMAN_MODEL = "anthropic/claude-sonnet-4"

# OpenRouter API endpoint
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"

# Data directory for conversation storage
DATA_DIR = "data/conversations"

# Council data directory
COUNCILS_DIR = "data/councils"
