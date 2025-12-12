"""FastAPI backend for LLMSCouncil."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import uuid
import json
import asyncio

from . import storage
from .council import (
    run_full_council, 
    generate_conversation_title, 
    stage1_collect_responses, 
    stage2_collect_rankings, 
    stage3_synthesize_final, 
    calculate_aggregate_rankings,
    run_council,
    run_star_mode,
    run_mesh_mode,
    run_chain_mode,
    run_tree_mode,
)
from .personas import (
    get_all_personas,
    get_persona,
    get_personas_by_type,
    PersonaType,
    ARCHETYPE_PERSONAS,
    REAL_PERSON_PERSONAS,
)
from .councils import (
    get_all_council_templates,
    get_council_template,
    get_all_interaction_modes,
    InteractionMode,
)
from .config import DEFAULT_MODEL

app = FastAPI(
    title="LLMSCouncil API",
    description="A platform for running AI councils with diverse personas",
    version="2.0.0",
)

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =============================================================================
# REQUEST/RESPONSE MODELS
# =============================================================================

class CreateCouncilRequest(BaseModel):
    """Request to create a new council."""
    template_id: Optional[str] = None
    name: Optional[str] = None
    persona_ids: List[str]
    chairman_id: str
    interaction_mode: str = "star"
    model: Optional[str] = None


class SendCouncilMessageRequest(BaseModel):
    """Request to send a message to a council."""
    content: str


class CreateConversationRequest(BaseModel):
    """Request to create a new conversation. (Legacy)"""
    pass


class SendMessageRequest(BaseModel):
    """Request to send a message in a conversation. (Legacy)"""
    content: str


class UpdateCouncilRequest(BaseModel):
    """Request to update a council."""
    name: Optional[str] = None


class UpdateConversationRequest(BaseModel):
    """Request to update a conversation."""
    title: Optional[str] = None


# =============================================================================
# HEALTH CHECK
# =============================================================================

@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "ok", 
        "service": "LLMSCouncil API",
        "version": "2.0.0",
    }


# =============================================================================
# PERSONAS API
# =============================================================================

@app.get("/api/personas")
async def list_personas():
    """Get all available personas."""
    personas = get_all_personas()
    return {
        "personas": [p.to_dict() for p in personas],
        "archetypes": [p.to_dict() for p in ARCHETYPE_PERSONAS.values()],
        "real_people": [p.to_dict() for p in REAL_PERSON_PERSONAS.values()],
    }


@app.get("/api/personas/{persona_id}")
async def get_persona_detail(persona_id: str):
    """Get a specific persona by ID."""
    persona = get_persona(persona_id)
    if persona is None:
        raise HTTPException(status_code=404, detail="Persona not found")
    return persona.to_dict()


# =============================================================================
# COUNCIL TEMPLATES API
# =============================================================================

@app.get("/api/templates")
async def list_council_templates():
    """Get all available council templates."""
    templates = get_all_council_templates()
    return {
        "templates": [t.to_dict() for t in templates],
    }


@app.get("/api/templates/{template_id}")
async def get_template_detail(template_id: str):
    """Get a specific council template by ID."""
    template = get_council_template(template_id)
    if template is None:
        raise HTTPException(status_code=404, detail="Template not found")
    return template.to_dict()


# =============================================================================
# INTERACTION MODES API
# =============================================================================

@app.get("/api/modes")
async def list_interaction_modes():
    """Get all available interaction modes."""
    return {
        "modes": get_all_interaction_modes(),
    }


# =============================================================================
# COUNCILS API
# =============================================================================

@app.get("/api/councils")
async def list_councils():
    """List all councils."""
    return storage.list_councils()


@app.post("/api/councils")
async def create_council(request: CreateCouncilRequest):
    """Create a new council."""
    council_id = str(uuid.uuid4())
    
    # Generate name from template if not provided
    name = request.name
    if not name and request.template_id:
        template = get_council_template(request.template_id)
        if template:
            name = f"{template.name} Session"
    name = name or "New Council"
    
    council = storage.create_council(
        council_id=council_id,
        template_id=request.template_id,
        name=name,
        persona_ids=request.persona_ids,
        chairman_id=request.chairman_id,
        interaction_mode=request.interaction_mode,
        model=request.model,
    )
    
    return council


@app.get("/api/councils/{council_id}")
async def get_council(council_id: str):
    """Get a specific council with all its messages."""
    council = storage.get_council(council_id)
    if council is None:
        raise HTTPException(status_code=404, detail="Council not found")
    return council


@app.patch("/api/councils/{council_id}")
async def update_council(council_id: str, request: UpdateCouncilRequest):
    """Update a council (e.g., rename)."""
    council = storage.get_council(council_id)
    if council is None:
        raise HTTPException(status_code=404, detail="Council not found")
    
    if request.name is not None:
        storage.update_council_name(council_id, request.name)
    
    return storage.get_council(council_id)


@app.delete("/api/councils/{council_id}")
async def delete_council(council_id: str):
    """Delete a council."""
    success = storage.delete_council(council_id)
    if not success:
        raise HTTPException(status_code=404, detail="Council not found")
    return {"status": "deleted"}


@app.post("/api/councils/{council_id}/message")
async def send_council_message(council_id: str, request: SendCouncilMessageRequest):
    """Send a message to a council and get the council's response."""
    council = storage.get_council(council_id)
    if council is None:
        raise HTTPException(status_code=404, detail="Council not found")
    
    # Add user message
    storage.add_council_message(council_id, "user", content=request.content)
    
    # Generate title if first message
    is_first_message = len(council["messages"]) == 0
    if is_first_message:
        title = await generate_conversation_title(request.content)
        storage.update_council_name(council_id, title)
    
    # Get interaction mode
    mode = InteractionMode(council["interaction_mode"])
    model = council.get("model") or DEFAULT_MODEL
    
    # Run the council
    response = await run_council(
        user_query=request.content,
        persona_ids=council["persona_ids"],
        chairman_id=council["chairman_id"],
        mode=mode,
        model=model,
    )
    
    # Save council response
    storage.add_council_message(council_id, "council", council_response=response)
    
    return response


@app.post("/api/councils/{council_id}/message/stream")
async def send_council_message_stream(council_id: str, request: SendCouncilMessageRequest):
    """Send a message to a council with streaming updates."""
    council = storage.get_council(council_id)
    if council is None:
        raise HTTPException(status_code=404, detail="Council not found")
    
    is_first_message = len(council["messages"]) == 0
    mode = InteractionMode(council["interaction_mode"])
    model = council.get("model") or DEFAULT_MODEL
    
    async def event_generator():
        try:
            # Add user message
            storage.add_council_message(council_id, "user", content=request.content)
            
            # Start title generation in parallel
            title_task = None
            if is_first_message:
                title_task = asyncio.create_task(generate_conversation_title(request.content))
            
            # Get personas
            from .personas import get_persona
            personas = [get_persona(pid) for pid in council["persona_ids"] if get_persona(pid)]
            chairman = get_persona(council["chairman_id"])
            
            if not personas:
                yield f"data: {json.dumps({'type': 'error', 'message': 'No valid personas'})}\n\n"
                return
            
            if not chairman:
                chairman = personas[0]
            
            # Run based on mode
            if mode == InteractionMode.STAR:
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'perspectives'})}\n\n"
                
                from .council import query_personas_parallel
                stage1 = await query_personas_parallel(personas, request.content, model)
                yield f"data: {json.dumps({'type': 'perspectives_complete', 'data': stage1})}\n\n"
                
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'synthesis'})}\n\n"
                
                # Build synthesis
                valid_responses = [r for r in stage1 if not r.get('error')]
                responses_text = "\n\n".join([
                    f"**{r['persona_name']}** ({r['persona_icon']}):\n{r['response']}"
                    for r in valid_responses
                ])
                
                synthesis_prompt = f"""As the Chairman, synthesize the council's perspectives.

**Question:** {request.content}

**Perspectives:**
{responses_text}

Provide a comprehensive synthesis:"""
                
                from .openrouter import query_model
                messages = [
                    {"role": "system", "content": chairman.system_prompt},
                    {"role": "user", "content": synthesis_prompt}
                ]
                synthesis_response = await query_model(model, messages)
                
                synthesis = {
                    "persona_id": chairman.id,
                    "persona_name": chairman.name,
                    "persona_icon": chairman.icon,
                    "persona_color": chairman.color,
                    "response": synthesis_response.get('content', '') if synthesis_response else "Error",
                }
                
                yield f"data: {json.dumps({'type': 'synthesis_complete', 'data': synthesis})}\n\n"
                
                response = {
                    "mode": mode.value,
                    "stage1": stage1,
                    "synthesis": synthesis,
                    "metadata": {"mode": mode.value},
                }
                
            elif mode == InteractionMode.MESH:
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'perspectives'})}\n\n"
                
                from .council import query_personas_parallel
                stage1 = await query_personas_parallel(personas, request.content, model)
                yield f"data: {json.dumps({'type': 'perspectives_complete', 'data': stage1})}\n\n"
                
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'debate'})}\n\n"
                
                # Debate phase
                valid_responses = [r for r in stage1 if not r.get('error')]
                responses_context = "\n\n".join([
                    f"**{r['persona_name']}** ({r['persona_icon']}):\n{r['response']}"
                    for r in valid_responses
                ])
                
                debate_prompt = f"""Council debate on: {request.content}

**Other perspectives:**
{responses_context}

Review others, agree/disagree, and add your refined position:"""

                debate = await query_personas_parallel(personas, debate_prompt, model)
                yield f"data: {json.dumps({'type': 'debate_complete', 'data': debate})}\n\n"
                
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'synthesis'})}\n\n"
                
                # Synthesis
                debate_context = "\n\n".join([
                    f"**{r['persona_name']}** (debate):\n{r['response']}"
                    for r in debate if not r.get('error')
                ])
                
                synthesis_prompt = f"""As Chairman, synthesize this debate.

**Question:** {request.content}

**Initial Perspectives:**
{responses_context}

**Debate:**
{debate_context}

Final synthesis:"""

                from .openrouter import query_model
                messages = [
                    {"role": "system", "content": chairman.system_prompt},
                    {"role": "user", "content": synthesis_prompt}
                ]
                synthesis_response = await query_model(model, messages)
                
                synthesis = {
                    "persona_id": chairman.id,
                    "persona_name": chairman.name,
                    "persona_icon": chairman.icon,
                    "persona_color": chairman.color,
                    "response": synthesis_response.get('content', '') if synthesis_response else "Error",
                }
                
                yield f"data: {json.dumps({'type': 'synthesis_complete', 'data': synthesis})}\n\n"
                
                response = {
                    "mode": mode.value,
                    "stage1": stage1,
                    "debate": debate,
                    "synthesis": synthesis,
                    "metadata": {"mode": mode.value},
                }
                
            elif mode == InteractionMode.CHAIN:
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'chain'})}\n\n"
                
                chain_results = []
                previous_response = ""
                
                from .council import query_persona_response
                
                for i, persona in enumerate(personas):
                    yield f"data: {json.dumps({'type': 'chain_step', 'step': i, 'persona': persona.name})}\n\n"
                    
                    if i == 0:
                        context = ""
                    else:
                        context = f"**Previous responses:**\n{previous_response}\n\nBuild upon and refine:"
                    
                    result = await query_persona_response(persona, request.content, model, context)
                    chain_results.append(result)
                    previous_response += f"\n\n**{result['persona_name']}**:\n{result['response']}"
                    
                    yield f"data: {json.dumps({'type': 'chain_response', 'step': i, 'data': result})}\n\n"
                
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'synthesis'})}\n\n"
                
                # Chairman synthesis
                synthesis_prompt = f"""As Chairman, provide the final refined answer.

**Question:** {request.content}

**Chain of Refinements:**
{previous_response}

Final answer:"""

                from .openrouter import query_model
                messages = [
                    {"role": "system", "content": chairman.system_prompt},
                    {"role": "user", "content": synthesis_prompt}
                ]
                synthesis_response = await query_model(model, messages)
                
                synthesis = {
                    "persona_id": chairman.id,
                    "persona_name": chairman.name,
                    "persona_icon": chairman.icon,
                    "persona_color": chairman.color,
                    "response": synthesis_response.get('content', '') if synthesis_response else "Error",
                }
                
                yield f"data: {json.dumps({'type': 'synthesis_complete', 'data': synthesis})}\n\n"
                
                response = {
                    "mode": mode.value,
                    "chain": chain_results,
                    "synthesis": synthesis,
                    "metadata": {"mode": mode.value},
                }
                
            elif mode == InteractionMode.TREE:
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'delegation'})}\n\n"
                
                # Chairman delegation
                delegation_prompt = f"""Analyze and delegate sub-tasks to your council.

**Question:** {request.content}

**Council Members:**
{chr(10).join([f"- {p.name} ({p.icon}): {p.description}" for p in personas])}

Delegate specific aspects to each member:"""

                from .openrouter import query_model
                messages = [
                    {"role": "system", "content": chairman.system_prompt},
                    {"role": "user", "content": delegation_prompt}
                ]
                delegation_response = await query_model(model, messages)
                
                delegation = {
                    "persona_id": chairman.id,
                    "persona_name": chairman.name,
                    "persona_icon": chairman.icon,
                    "response": delegation_response.get('content', '') if delegation_response else "Error",
                }
                
                yield f"data: {json.dumps({'type': 'delegation_complete', 'data': delegation})}\n\n"
                
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'specialists'})}\n\n"
                
                # Specialist responses
                specialist_context = f"""Chairman's delegation:
{delegation['response']}

**Original Question:** {request.content}

Focus on your delegated aspect:"""

                from .council import query_personas_parallel
                specialists = await query_personas_parallel(personas, request.content, model, specialist_context)
                yield f"data: {json.dumps({'type': 'specialists_complete', 'data': specialists})}\n\n"
                
                yield f"data: {json.dumps({'type': 'stage_start', 'stage': 'synthesis'})}\n\n"
                
                # Final synthesis
                specialist_text = "\n\n".join([
                    f"**{r['persona_name']}**:\n{r['response']}"
                    for r in specialists if not r.get('error')
                ])
                
                synthesis_prompt = f"""Synthesize specialist responses.

**Question:** {request.content}

**Specialist Responses:**
{specialist_text}

Comprehensive final answer:"""

                messages = [
                    {"role": "system", "content": chairman.system_prompt},
                    {"role": "user", "content": synthesis_prompt}
                ]
                synthesis_response = await query_model(model, messages)
                
                synthesis = {
                    "persona_id": chairman.id,
                    "persona_name": chairman.name,
                    "persona_icon": chairman.icon,
                    "persona_color": chairman.color,
                    "response": synthesis_response.get('content', '') if synthesis_response else "Error",
                }
                
                yield f"data: {json.dumps({'type': 'synthesis_complete', 'data': synthesis})}\n\n"
                
                response = {
                    "mode": mode.value,
                    "delegation": delegation,
                    "specialists": specialists,
                    "synthesis": synthesis,
                    "metadata": {"mode": mode.value},
                }
            
            else:
                yield f"data: {json.dumps({'type': 'error', 'message': f'Unknown mode: {mode}'})}\n\n"
                return
            
            # Save response
            storage.add_council_message(council_id, "council", council_response=response)
            
            # Wait for title
            if title_task:
                title = await title_task
                storage.update_council_name(council_id, title)
                yield f"data: {json.dumps({'type': 'title_complete', 'data': {'title': title}})}\n\n"
            
            yield f"data: {json.dumps({'type': 'complete'})}\n\n"
            
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


# =============================================================================
# LEGACY API (Original conversation endpoints)
# =============================================================================

@app.get("/api/conversations")
async def list_conversations():
    """List all conversations (metadata only). (Legacy)"""
    return storage.list_conversations()


@app.post("/api/conversations")
async def create_conversation(request: CreateConversationRequest):
    """Create a new conversation. (Legacy)"""
    conversation_id = str(uuid.uuid4())
    conversation = storage.create_conversation(conversation_id)
    return conversation


@app.get("/api/conversations/{conversation_id}")
async def get_conversation(conversation_id: str):
    """Get a specific conversation. (Legacy)"""
    conversation = storage.get_conversation(conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@app.patch("/api/conversations/{conversation_id}")
async def update_conversation(conversation_id: str, request: UpdateConversationRequest):
    """Update a conversation (e.g., rename). (Legacy)"""
    conversation = storage.get_conversation(conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    if request.title is not None:
        storage.update_conversation_title(conversation_id, request.title)
    
    return storage.get_conversation(conversation_id)


@app.delete("/api/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation. (Legacy)"""
    success = storage.delete_conversation(conversation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"status": "deleted"}


@app.post("/api/conversations/{conversation_id}/message")
async def send_message(conversation_id: str, request: SendMessageRequest):
    """Send a message in a conversation. (Legacy)"""
    conversation = storage.get_conversation(conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    is_first_message = len(conversation["messages"]) == 0
    storage.add_user_message(conversation_id, request.content)
    
    if is_first_message:
        title = await generate_conversation_title(request.content)
        storage.update_conversation_title(conversation_id, title)
    
    stage1_results, stage2_results, stage3_result, metadata = await run_full_council(
        request.content
    )
    
    storage.add_assistant_message(
        conversation_id,
        stage1_results,
        stage2_results,
        stage3_result
    )
    
    return {
        "stage1": stage1_results,
        "stage2": stage2_results,
        "stage3": stage3_result,
        "metadata": metadata
    }


@app.post("/api/conversations/{conversation_id}/message/stream")
async def send_message_stream(conversation_id: str, request: SendMessageRequest):
    """Send a message with streaming. (Legacy)"""
    conversation = storage.get_conversation(conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    is_first_message = len(conversation["messages"]) == 0
    
    async def event_generator():
        try:
            storage.add_user_message(conversation_id, request.content)
            
            title_task = None
            if is_first_message:
                title_task = asyncio.create_task(generate_conversation_title(request.content))
            
            yield f"data: {json.dumps({'type': 'stage1_start'})}\n\n"
            stage1_results = await stage1_collect_responses(request.content)
            yield f"data: {json.dumps({'type': 'stage1_complete', 'data': stage1_results})}\n\n"
            
            yield f"data: {json.dumps({'type': 'stage2_start'})}\n\n"
            stage2_results, label_to_model = await stage2_collect_rankings(request.content, stage1_results)
            aggregate_rankings = calculate_aggregate_rankings(stage2_results, label_to_model)
            yield f"data: {json.dumps({'type': 'stage2_complete', 'data': stage2_results, 'metadata': {'label_to_model': label_to_model, 'aggregate_rankings': aggregate_rankings}})}\n\n"
            
            yield f"data: {json.dumps({'type': 'stage3_start'})}\n\n"
            stage3_result = await stage3_synthesize_final(request.content, stage1_results, stage2_results)
            yield f"data: {json.dumps({'type': 'stage3_complete', 'data': stage3_result})}\n\n"
            
            if title_task:
                title = await title_task
                storage.update_conversation_title(conversation_id, title)
                yield f"data: {json.dumps({'type': 'title_complete', 'data': {'title': title}})}\n\n"
            
            storage.add_assistant_message(
                conversation_id,
                stage1_results,
                stage2_results,
                stage3_result
            )
            
            yield f"data: {json.dumps({'type': 'complete'})}\n\n"
            
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
