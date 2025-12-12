"""
Council definitions for LLMSCouncil.

Councils are pre-curated groups of personas for specific domains:
- Startup Council
- History Council  
- Philosophy Council

Each council can operate in different interaction modes:
- Star (Moderator/Judge)
- Mesh (Everyone debates everyone)
- Chain (Sequential refinement)
- Tree (Manager → sub-agents)
"""

from typing import Dict, List, Any, Optional
from dataclasses import dataclass, field, asdict
from enum import Enum


class InteractionMode(str, Enum):
    """How personas interact within a council."""
    STAR = "star"       # Moderator-centered: All personas respond, chairman synthesizes
    MESH = "mesh"       # Everyone debates: Personas critique and respond to each other
    CHAIN = "chain"     # Sequential: Each persona builds on the previous response
    TREE = "tree"       # Hierarchical: Manager delegates to sub-agents, then synthesizes


@dataclass
class CouncilTemplate:
    """A pre-built council template for a specific domain."""
    id: str
    name: str
    description: str
    icon: str
    color: str
    default_personas: List[str]  # List of persona IDs
    default_chairman: str  # Persona ID for the chairman/moderator
    recommended_mode: InteractionMode
    tags: List[str] = field(default_factory=list)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization."""
        return {
            **asdict(self),
            "recommended_mode": self.recommended_mode.value
        }


# =============================================================================
# PRE-BUILT COUNCIL TEMPLATES
# =============================================================================

COUNCIL_TEMPLATES: Dict[str, CouncilTemplate] = {
    "startup": CouncilTemplate(
        id="startup",
        name="Startup Council",
        description="A board of advisors for startup decisions, product strategy, and business planning. Get multi-perspective analysis on product ideas, go-to-market strategies, and business models.",
        icon="🚀",
        color="#8B5CF6",
        default_personas=[
            "visionary",
            "investor",
            "engineer",
            "skeptic",
            "optimizer",
        ],
        default_chairman="visionary",
        recommended_mode=InteractionMode.STAR,
        tags=["business", "product", "strategy", "innovation"],
    ),
    
    "history": CouncilTemplate(
        id="history",
        name="History Council",
        description="A gathering of history's greatest strategic minds. Explore historical parallels, strategic decisions, and lessons from the past through multiple perspectives.",
        icon="📜",
        color="#DC2626",
        default_personas=[
            "chanakya",
            "marcus_aurelius",
            "aristotle",
            "socrates",
            "skeptic",
        ],
        default_chairman="aristotle",
        recommended_mode=InteractionMode.MESH,
        tags=["history", "strategy", "leadership", "wisdom"],
    ),
    
    "philosophy": CouncilTemplate(
        id="philosophy",
        name="Philosophy Council",
        description="A symposium of philosophical perspectives. Examine questions of ethics, meaning, knowledge, and existence through diverse philosophical lenses.",
        icon="🏛️",
        color="#3B82F6",
        default_personas=[
            "socrates",
            "aristotle",
            "buddha",
            "marcus_aurelius",
            "ethical_guardian",
        ],
        default_chairman="socrates",
        recommended_mode=InteractionMode.MESH,
        tags=["philosophy", "ethics", "wisdom", "thought"],
    ),
    
    "investor": CouncilTemplate(
        id="investor",
        name="Investment Council",
        description="A committee of investment minds analyzing opportunities. Evaluate investments, assess risks, and think about long-term value creation.",
        icon="💰",
        color="#10B981",
        default_personas=[
            "warren_buffett",
            "charlie_munger",
            "investor",
            "skeptic",
            "ethical_guardian",
        ],
        default_chairman="warren_buffett",
        recommended_mode=InteractionMode.STAR,
        tags=["investing", "finance", "value", "risk"],
    ),
    
    "innovation": CouncilTemplate(
        id="innovation",
        name="Innovation Council",
        description="A think tank for breakthrough ideas. Challenge assumptions, imagine possibilities, and design the future with first-principles thinking.",
        icon="💡",
        color="#F59E0B",
        default_personas=[
            "steve_jobs",
            "elon_musk",
            "visionary",
            "engineer",
            "skeptic",
        ],
        default_chairman="visionary",
        recommended_mode=InteractionMode.CHAIN,
        tags=["innovation", "product", "technology", "design"],
    ),
    
    "ethics": CouncilTemplate(
        id="ethics",
        name="Ethics Council",
        description="A council for moral reasoning and ethical decision-making. Navigate complex ethical dilemmas with wisdom from multiple traditions.",
        icon="⚖️",
        color="#6366F1",
        default_personas=[
            "buddha",
            "aristotle",
            "marcus_aurelius",
            "ethical_guardian",
            "skeptic",
        ],
        default_chairman="ethical_guardian",
        recommended_mode=InteractionMode.MESH,
        tags=["ethics", "morality", "values", "philosophy"],
    ),
}


# =============================================================================
# INTERACTION MODE DESCRIPTIONS
# =============================================================================

INTERACTION_MODE_INFO: Dict[InteractionMode, Dict[str, str]] = {
    InteractionMode.STAR: {
        "name": "Star Mode",
        "subtitle": "Moderator-Centered",
        "description": "All council members share their perspectives independently, then the Chairman synthesizes the collective wisdom into a final answer.",
        "icon": "⭐",
        "best_for": "Getting diverse opinions quickly with a unified synthesis",
        "flow": "Question → All respond in parallel → Chairman synthesizes",
    },
    InteractionMode.MESH: {
        "name": "Mesh Mode", 
        "subtitle": "Debate & Discussion",
        "description": "Council members debate with each other, critiquing and building on each other's ideas before reaching a synthesis.",
        "icon": "🔗",
        "best_for": "Complex topics that benefit from intellectual debate",
        "flow": "Question → Initial responses → Cross-critique → Final synthesis",
    },
    InteractionMode.CHAIN: {
        "name": "Chain Mode",
        "subtitle": "Sequential Refinement",
        "description": "Each council member builds upon the previous response, progressively refining and improving the answer.",
        "icon": "⛓️",
        "best_for": "Ideas that benefit from iterative improvement",
        "flow": "Question → Persona 1 → Persona 2 refines → ... → Final answer",
    },
    InteractionMode.TREE: {
        "name": "Tree Mode",
        "subtitle": "Hierarchical Delegation",
        "description": "The Chairman breaks down the question and delegates sub-tasks to specialists, then synthesizes their work.",
        "icon": "🌳",
        "best_for": "Complex multi-faceted problems requiring specialization",
        "flow": "Question → Chairman delegates → Specialists respond → Chairman synthesizes",
    },
}


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

def get_council_template(template_id: str) -> Optional[CouncilTemplate]:
    """Get a council template by ID."""
    return COUNCIL_TEMPLATES.get(template_id)


def get_all_council_templates() -> List[CouncilTemplate]:
    """Get all available council templates."""
    return list(COUNCIL_TEMPLATES.values())


def get_interaction_mode_info(mode: InteractionMode) -> Dict[str, str]:
    """Get information about an interaction mode."""
    return INTERACTION_MODE_INFO.get(mode, {})


def get_all_interaction_modes() -> List[Dict[str, Any]]:
    """Get all interaction modes with their info."""
    return [
        {"mode": mode.value, **info}
        for mode, info in INTERACTION_MODE_INFO.items()
    ]

