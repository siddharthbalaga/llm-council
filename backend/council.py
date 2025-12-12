"""
Council orchestration for LLMSCouncil.

Supports multiple interaction modes:
- Star: All respond → Chairman synthesizes
- Mesh: All respond → Cross-debate → Synthesis
- Chain: Sequential refinement
- Tree: Hierarchical delegation
"""

from typing import List, Dict, Any, Tuple, Optional
from .openrouter import query_models_parallel, query_model, query_persona
from .config import COUNCIL_MODELS, CHAIRMAN_MODEL, DEFAULT_MODEL
from .personas import Persona, get_persona, ALL_PERSONAS
from .councils import InteractionMode, CouncilTemplate, get_council_template


# =============================================================================
# PERSONA-BASED QUERIES
# =============================================================================

async def query_persona_response(
    persona: Persona,
    user_query: str,
    model: str = None,
    context: str = "",
) -> Dict[str, Any]:
    """
    Query a single persona for their response.
    
    Args:
        persona: The persona to query
        user_query: The user's question
        model: Override model (defaults to DEFAULT_MODEL)
        context: Additional context for the query
        
    Returns:
        Dict with persona info and response
    """
    model = model or DEFAULT_MODEL
    
    messages = [
        {"role": "system", "content": persona.system_prompt},
        {"role": "user", "content": f"{context}\n\n{user_query}" if context else user_query}
    ]
    
    response = await query_model(model, messages)
    
    return {
        "persona_id": persona.id,
        "persona_name": persona.name,
        "persona_icon": persona.icon,
        "persona_color": persona.color,
        "model": model,
        "response": response.get('content', '') if response else "Error: Failed to get response",
        "error": response is None,
    }


async def query_personas_parallel(
    personas: List[Persona],
    user_query: str,
    model: str = None,
    context: str = "",
) -> List[Dict[str, Any]]:
    """Query multiple personas in parallel."""
    import asyncio
    
    tasks = [
        query_persona_response(persona, user_query, model, context)
        for persona in personas
    ]
    
    return await asyncio.gather(*tasks)


# =============================================================================
# INTERACTION MODE: STAR
# =============================================================================

async def run_star_mode(
    user_query: str,
    personas: List[Persona],
    chairman: Persona,
    model: str = None,
) -> Tuple[List, Dict, Dict]:
    """
    Star mode: All personas respond independently, chairman synthesizes.
    
    This is similar to the original 3-stage process but with personas.
    """
    model = model or DEFAULT_MODEL
    
    # Stage 1: All personas respond in parallel
    stage1_results = await query_personas_parallel(personas, user_query, model)
    
    # Remove failed responses
    valid_responses = [r for r in stage1_results if not r.get('error')]
    
    if not valid_responses:
        return stage1_results, {
            "persona_id": chairman.id,
            "persona_name": chairman.name,
            "response": "Error: No council members were able to respond.",
        }, {}
    
    # Stage 2: Chairman synthesizes
    responses_text = "\n\n".join([
        f"**{r['persona_name']}** ({r['persona_icon']}):\n{r['response']}"
        for r in valid_responses
    ])
    
    synthesis_prompt = f"""As the Chairman of this council, synthesize the perspectives from all council members into a comprehensive answer.

**Original Question:** {user_query}

**Council Perspectives:**
{responses_text}

**Your Task:**
As {chairman.name}, consider all perspectives and provide a unified, well-reasoned answer that:
1. Acknowledges the key insights from each council member
2. Identifies areas of agreement and disagreement
3. Synthesizes the best ideas into a cohesive response
4. Provides a clear, actionable conclusion

Provide your synthesis:"""

    messages = [
        {"role": "system", "content": chairman.system_prompt},
        {"role": "user", "content": synthesis_prompt}
    ]
    
    synthesis_response = await query_model(model, messages)
    
    synthesis_result = {
        "persona_id": chairman.id,
        "persona_name": chairman.name,
        "persona_icon": chairman.icon,
        "persona_color": chairman.color,
        "model": model,
        "response": synthesis_response.get('content', '') if synthesis_response else "Error: Chairman failed to synthesize.",
    }
    
    metadata = {
        "mode": InteractionMode.STAR.value,
        "total_personas": len(personas),
        "successful_responses": len(valid_responses),
    }
    
    return stage1_results, synthesis_result, metadata


# =============================================================================
# INTERACTION MODE: MESH
# =============================================================================

async def run_mesh_mode(
    user_query: str,
    personas: List[Persona],
    chairman: Persona,
    model: str = None,
) -> Tuple[List, List, Dict, Dict]:
    """
    Mesh mode: All personas respond, then debate/critique each other.
    
    Returns:
        Tuple of (initial_responses, debate_responses, synthesis, metadata)
    """
    model = model or DEFAULT_MODEL
    
    # Stage 1: Initial responses from all personas
    stage1_results = await query_personas_parallel(personas, user_query, model)
    valid_responses = [r for r in stage1_results if not r.get('error')]
    
    if len(valid_responses) < 2:
        synthesis = {
            "persona_id": chairman.id,
            "persona_name": chairman.name,
            "response": "Error: Not enough responses for debate.",
        }
        return stage1_results, [], synthesis, {}
    
    # Stage 2: Each persona critiques and responds to others
    responses_context = "\n\n".join([
        f"**{r['persona_name']}** ({r['persona_icon']}):\n{r['response']}"
        for r in valid_responses
    ])
    
    debate_prompt = f"""You are participating in a council debate on the following question:

**Original Question:** {user_query}

**Other Council Members' Responses:**
{responses_context}

**Your Task:**
1. Review the other perspectives
2. Identify points you agree with and why
3. Challenge or critique points you disagree with
4. Offer any additional insights the others may have missed
5. Refine or strengthen your own position

Provide your debate contribution:"""

    debate_results = await query_personas_parallel(personas, debate_prompt, model)
    
    # Stage 3: Chairman synthesizes the debate
    debate_context = "\n\n".join([
        f"**{r['persona_name']}** (debate round):\n{r['response']}"
        for r in debate_results if not r.get('error')
    ])
    
    synthesis_prompt = f"""As Chairman, synthesize this council debate into a final answer.

**Original Question:** {user_query}

**Initial Perspectives:**
{responses_context}

**Debate Contributions:**
{debate_context}

**Your Task:**
Synthesize all perspectives and debates into a comprehensive final answer that:
1. Captures the key agreements across the council
2. Addresses the main points of disagreement
3. Provides a balanced, well-reasoned conclusion
4. Highlights the strongest arguments from the debate

Provide your final synthesis:"""

    messages = [
        {"role": "system", "content": chairman.system_prompt},
        {"role": "user", "content": synthesis_prompt}
    ]
    
    synthesis_response = await query_model(model, messages)
    
    synthesis_result = {
        "persona_id": chairman.id,
        "persona_name": chairman.name,
        "persona_icon": chairman.icon,
        "persona_color": chairman.color,
        "model": model,
        "response": synthesis_response.get('content', '') if synthesis_response else "Error",
    }
    
    metadata = {
        "mode": InteractionMode.MESH.value,
        "total_personas": len(personas),
        "successful_initial": len(valid_responses),
        "successful_debate": len([r for r in debate_results if not r.get('error')]),
    }
    
    return stage1_results, debate_results, synthesis_result, metadata


# =============================================================================
# INTERACTION MODE: CHAIN
# =============================================================================

async def run_chain_mode(
    user_query: str,
    personas: List[Persona],
    chairman: Persona,
    model: str = None,
) -> Tuple[List, Dict, Dict]:
    """
    Chain mode: Each persona builds on the previous response sequentially.
    """
    model = model or DEFAULT_MODEL
    
    chain_results = []
    previous_response = ""
    
    for i, persona in enumerate(personas):
        if i == 0:
            # First persona responds to the original question
            context = ""
        else:
            # Subsequent personas build on previous responses
            context = f"""**Previous responses in this chain:**

{previous_response}

**Your task:** Build upon, refine, and improve the above response. Add your unique perspective while preserving valuable insights."""
        
        result = await query_persona_response(persona, user_query, model, context)
        chain_results.append(result)
        
        # Update context for next persona
        previous_response += f"\n\n**{result['persona_name']}** ({result['persona_icon']}):\n{result['response']}"
    
    # Chairman provides final synthesis
    synthesis_prompt = f"""As Chairman, review this chain of refinements and provide the final answer.

**Original Question:** {user_query}

**Chain of Responses:**
{previous_response}

**Your Task:**
Provide the definitive final answer that captures the best of all chain contributions."""

    messages = [
        {"role": "system", "content": chairman.system_prompt},
        {"role": "user", "content": synthesis_prompt}
    ]
    
    synthesis_response = await query_model(model, messages)
    
    synthesis_result = {
        "persona_id": chairman.id,
        "persona_name": chairman.name,
        "persona_icon": chairman.icon,
        "persona_color": chairman.color,
        "model": model,
        "response": synthesis_response.get('content', '') if synthesis_response else "Error",
    }
    
    metadata = {
        "mode": InteractionMode.CHAIN.value,
        "total_personas": len(personas),
        "chain_length": len(chain_results),
    }
    
    return chain_results, synthesis_result, metadata


# =============================================================================
# INTERACTION MODE: TREE
# =============================================================================

async def run_tree_mode(
    user_query: str,
    personas: List[Persona],
    chairman: Persona,
    model: str = None,
) -> Tuple[Dict, List, Dict, Dict]:
    """
    Tree mode: Chairman delegates sub-tasks to specialists, then synthesizes.
    """
    model = model or DEFAULT_MODEL
    
    # Stage 1: Chairman analyzes and delegates
    delegation_prompt = f"""As Chairman, analyze this question and break it down into specialized sub-tasks for your council members.

**Question:** {user_query}

**Available Council Members:**
{chr(10).join([f"- {p.name} ({p.icon}): {p.description}" for p in personas])}

**Your Task:**
1. Analyze the question and identify distinct aspects that need expert input
2. Assign specific sub-questions to the most appropriate council members
3. For each assignment, explain what specific aspect you want them to address

Provide your delegation plan in this format:
For each council member, state:
- **[Persona Name]**: [Specific sub-question or aspect to address]

Delegation Plan:"""

    messages = [
        {"role": "system", "content": chairman.system_prompt},
        {"role": "user", "content": delegation_prompt}
    ]
    
    delegation_response = await query_model(model, messages)
    
    delegation_result = {
        "persona_id": chairman.id,
        "persona_name": chairman.name,
        "persona_icon": chairman.icon,
        "model": model,
        "response": delegation_response.get('content', '') if delegation_response else "Error",
        "type": "delegation",
    }
    
    # Stage 2: Each persona responds to their delegated task
    specialist_context = f"""The Chairman has analyzed the following question and delegated specific aspects to council members:

**Original Question:** {user_query}

**Chairman's Delegation:**
{delegation_result['response']}

**Your Task:** Focus specifically on the aspect delegated to you and provide your expert analysis."""

    specialist_results = await query_personas_parallel(personas, user_query, model, specialist_context)
    
    # Stage 3: Chairman synthesizes specialist responses
    specialist_text = "\n\n".join([
        f"**{r['persona_name']}** ({r['persona_icon']}):\n{r['response']}"
        for r in specialist_results if not r.get('error')
    ])
    
    synthesis_prompt = f"""As Chairman, synthesize the specialist responses into a comprehensive answer.

**Original Question:** {user_query}

**Your Delegation Plan:**
{delegation_result['response']}

**Specialist Responses:**
{specialist_text}

**Your Task:**
Integrate all specialist insights into a unified, comprehensive final answer."""

    messages = [
        {"role": "system", "content": chairman.system_prompt},
        {"role": "user", "content": synthesis_prompt}
    ]
    
    synthesis_response = await query_model(model, messages)
    
    synthesis_result = {
        "persona_id": chairman.id,
        "persona_name": chairman.name,
        "persona_icon": chairman.icon,
        "persona_color": chairman.color,
        "model": model,
        "response": synthesis_response.get('content', '') if synthesis_response else "Error",
        "type": "synthesis",
    }
    
    metadata = {
        "mode": InteractionMode.TREE.value,
        "total_personas": len(personas),
        "successful_specialists": len([r for r in specialist_results if not r.get('error')]),
    }
    
    return delegation_result, specialist_results, synthesis_result, metadata


# =============================================================================
# MAIN COUNCIL RUNNER
# =============================================================================

async def run_council(
    user_query: str,
    persona_ids: List[str],
    chairman_id: str,
    mode: InteractionMode,
    model: str = None,
) -> Dict[str, Any]:
    """
    Run a council session with the specified configuration.
    
    Args:
        user_query: The user's question
        persona_ids: List of persona IDs for council members
        chairman_id: Persona ID for the chairman
        mode: Interaction mode
        model: Model to use (defaults to DEFAULT_MODEL)
        
    Returns:
        Complete council response with all stages
    """
    # Resolve personas
    personas = [get_persona(pid) for pid in persona_ids if get_persona(pid)]
    chairman = get_persona(chairman_id)
    
    if not personas:
        return {"error": "No valid personas found"}
    
    if not chairman:
        chairman = personas[0]  # Fallback to first persona
    
    # Run the appropriate mode
    if mode == InteractionMode.STAR:
        stage1, synthesis, metadata = await run_star_mode(
            user_query, personas, chairman, model
        )
        return {
            "mode": mode.value,
            "stage1": stage1,
            "synthesis": synthesis,
            "metadata": metadata,
        }
        
    elif mode == InteractionMode.MESH:
        stage1, debate, synthesis, metadata = await run_mesh_mode(
            user_query, personas, chairman, model
        )
        return {
            "mode": mode.value,
            "stage1": stage1,
            "debate": debate,
            "synthesis": synthesis,
            "metadata": metadata,
        }
        
    elif mode == InteractionMode.CHAIN:
        chain, synthesis, metadata = await run_chain_mode(
            user_query, personas, chairman, model
        )
        return {
            "mode": mode.value,
            "chain": chain,
            "synthesis": synthesis,
            "metadata": metadata,
        }
        
    elif mode == InteractionMode.TREE:
        delegation, specialists, synthesis, metadata = await run_tree_mode(
            user_query, personas, chairman, model
        )
        return {
            "mode": mode.value,
            "delegation": delegation,
            "specialists": specialists,
            "synthesis": synthesis,
            "metadata": metadata,
        }
    
    return {"error": f"Unknown mode: {mode}"}


# =============================================================================
# LEGACY SUPPORT - Original 3-stage process
# =============================================================================

async def stage1_collect_responses(user_query: str) -> List[Dict[str, Any]]:
    """
    Stage 1: Collect individual responses from all council models.
    (Legacy support for original API)
    """
    messages = [{"role": "user", "content": user_query}]
    responses = await query_models_parallel(COUNCIL_MODELS, messages)
    
    stage1_results = []
    for model, response in responses.items():
        if response is not None:
            stage1_results.append({
                "model": model,
                "response": response.get('content', '')
            })
    
    return stage1_results


async def stage2_collect_rankings(
    user_query: str,
    stage1_results: List[Dict[str, Any]]
) -> Tuple[List[Dict[str, Any]], Dict[str, str]]:
    """Stage 2: Each model ranks the anonymized responses. (Legacy)"""
    labels = [chr(65 + i) for i in range(len(stage1_results))]
    
    label_to_model = {
        f"Response {label}": result['model']
        for label, result in zip(labels, stage1_results)
    }
    
    responses_text = "\n\n".join([
        f"Response {label}:\n{result['response']}"
        for label, result in zip(labels, stage1_results)
    ])
    
    ranking_prompt = f"""You are evaluating different responses to the following question:

Question: {user_query}

Here are the responses from different models (anonymized):

{responses_text}

Your task:
1. First, evaluate each response individually. For each response, explain what it does well and what it does poorly.
2. Then, at the very end of your response, provide a final ranking.

IMPORTANT: Your final ranking MUST be formatted EXACTLY as follows:
- Start with the line "FINAL RANKING:" (all caps, with colon)
- Then list the responses from best to worst as a numbered list
- Each line should be: number, period, space, then ONLY the response label (e.g., "1. Response A")

Now provide your evaluation and ranking:"""

    messages = [{"role": "user", "content": ranking_prompt}]
    responses = await query_models_parallel(COUNCIL_MODELS, messages)
    
    stage2_results = []
    for model, response in responses.items():
        if response is not None:
            full_text = response.get('content', '')
            parsed = parse_ranking_from_text(full_text)
            stage2_results.append({
                "model": model,
                "ranking": full_text,
                "parsed_ranking": parsed
            })
    
    return stage2_results, label_to_model


async def stage3_synthesize_final(
    user_query: str,
    stage1_results: List[Dict[str, Any]],
    stage2_results: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """Stage 3: Chairman synthesizes final response. (Legacy)"""
    stage1_text = "\n\n".join([
        f"Model: {result['model']}\nResponse: {result['response']}"
        for result in stage1_results
    ])
    
    stage2_text = "\n\n".join([
        f"Model: {result['model']}\nRanking: {result['ranking']}"
        for result in stage2_results
    ])
    
    chairman_prompt = f"""You are the Chairman of an LLM Council.

Original Question: {user_query}

STAGE 1 - Individual Responses:
{stage1_text}

STAGE 2 - Peer Rankings:
{stage2_text}

Your task as Chairman is to synthesize all of this information into a single, comprehensive, accurate answer. Consider:
- The individual responses and their insights
- The peer rankings and what they reveal about response quality
- Any patterns of agreement or disagreement

Provide a clear, well-reasoned final answer:"""

    messages = [{"role": "user", "content": chairman_prompt}]
    response = await query_model(CHAIRMAN_MODEL, messages)
    
    if response is None:
        return {
            "model": CHAIRMAN_MODEL,
            "response": "Error: Unable to generate final synthesis."
        }
    
    return {
        "model": CHAIRMAN_MODEL,
        "response": response.get('content', '')
    }


def parse_ranking_from_text(ranking_text: str) -> List[str]:
    """Parse the FINAL RANKING section from the model's response."""
    import re
    
    if "FINAL RANKING:" in ranking_text:
        parts = ranking_text.split("FINAL RANKING:")
        if len(parts) >= 2:
            ranking_section = parts[1]
            numbered_matches = re.findall(r'\d+\.\s*Response [A-Z]', ranking_section)
            if numbered_matches:
                return [re.search(r'Response [A-Z]', m).group() for m in numbered_matches]
            matches = re.findall(r'Response [A-Z]', ranking_section)
            return matches
    
    matches = re.findall(r'Response [A-Z]', ranking_text)
    return matches


def calculate_aggregate_rankings(
    stage2_results: List[Dict[str, Any]],
    label_to_model: Dict[str, str]
) -> List[Dict[str, Any]]:
    """Calculate aggregate rankings across all models."""
    from collections import defaultdict
    
    model_positions = defaultdict(list)
    
    for ranking in stage2_results:
        parsed_ranking = parse_ranking_from_text(ranking['ranking'])
        for position, label in enumerate(parsed_ranking, start=1):
            if label in label_to_model:
                model_name = label_to_model[label]
                model_positions[model_name].append(position)
    
    aggregate = []
    for model, positions in model_positions.items():
        if positions:
            avg_rank = sum(positions) / len(positions)
            aggregate.append({
                "model": model,
                "average_rank": round(avg_rank, 2),
                "rankings_count": len(positions)
            })
    
    aggregate.sort(key=lambda x: x['average_rank'])
    return aggregate


async def generate_conversation_title(user_query: str) -> str:
    """Generate a short title for a conversation."""
    title_prompt = f"""Generate a very short title (3-5 words maximum) that summarizes the following question.
The title should be concise and descriptive. Do not use quotes or punctuation in the title.

Question: {user_query}

Title:"""

    messages = [{"role": "user", "content": title_prompt}]
    response = await query_model("google/gemini-2.5-flash", messages, timeout=30.0)
    
    if response is None:
        return "New Council"
    
    title = response.get('content', 'New Council').strip().strip('"\'')
    
    if len(title) > 50:
        title = title[:47] + "..."
    
    return title


async def run_full_council(user_query: str) -> Tuple[List, List, Dict, Dict]:
    """Run the complete 3-stage council process. (Legacy)"""
    stage1_results = await stage1_collect_responses(user_query)
    
    if not stage1_results:
        return [], [], {
            "model": "error",
            "response": "All models failed to respond. Please try again."
        }, {}
    
    stage2_results, label_to_model = await stage2_collect_rankings(user_query, stage1_results)
    aggregate_rankings = calculate_aggregate_rankings(stage2_results, label_to_model)
    
    stage3_result = await stage3_synthesize_final(
        user_query, stage1_results, stage2_results
    )
    
    metadata = {
        "label_to_model": label_to_model,
        "aggregate_rankings": aggregate_rankings
    }
    
    return stage1_results, stage2_results, stage3_result, metadata
