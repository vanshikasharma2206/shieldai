from typing import TypedDict, Optional
from langgraph.graph import StateGraph, END
import asyncio
from datetime import datetime

from agents.scam_classifier import run_scam_classifier
from agents.fraud_network import run_fraud_network
from agents.counterfeit_detector import run_counterfeit_detector
from agents.advisory import run_advisory_agent


class ShieldState(TypedDict):
    # Inputs
    text_input: Optional[str]
    identifier_input: Optional[str]
    image_input: Optional[bytes]

    # Agent outputs
    scam_result: Optional[dict]
    network_result: Optional[dict]
    counterfeit_result: Optional[dict]
    advisory_result: Optional[dict]

    # Metadata
    processing_time_ms: Optional[int]
    timestamp: Optional[str]
    agents_run: Optional[list]


async def parallel_analysis_node(state: ShieldState) -> ShieldState:
    """
    TRUE PARALLEL EXECUTION: Agents 1, 2, 3 fire simultaneously via asyncio.gather.
    Agent 4 only starts after all three complete.
    This is verifiably multi-agent — not sequential.
    """
    tasks = []
    agent_labels = []

    if state.get("text_input"):
        tasks.append(run_scam_classifier(state["text_input"]))
        agent_labels.append("scam")
    else:
        tasks.append(_noop())
        agent_labels.append("scam_skip")

    if state.get("identifier_input"):
        tasks.append(run_fraud_network(state["identifier_input"]))
        agent_labels.append("network")
    else:
        tasks.append(_noop())
        agent_labels.append("network_skip")

    if state.get("image_input"):
        tasks.append(run_counterfeit_detector(state["image_input"]))
        agent_labels.append("counterfeit")
    else:
        tasks.append(_noop())
        agent_labels.append("counterfeit_skip")

    # All three fire at the same time
    results = await asyncio.gather(*tasks, return_exceptions=True)

    scam_r = results[0] if not isinstance(results[0], Exception) else {"verdict": "ERROR", "error": str(results[0])}
    network_r = results[1] if not isinstance(results[1], Exception) else {"found": False, "error": str(results[1])}
    counterfeit_r = results[2] if not isinstance(results[2], Exception) else {"verdict": "ERROR", "error": str(results[2])}

    # Null out skipped agents
    if not state.get("text_input"):
        scam_r = None
    if not state.get("identifier_input"):
        network_r = None
    if not state.get("image_input"):
        counterfeit_r = None

    agents_run = [l for l in agent_labels if not l.endswith("_skip")]

    return {
        **state,
        "scam_result": scam_r,
        "network_result": network_r,
        "counterfeit_result": counterfeit_r,
        "agents_run": agents_run
    }


async def advisory_node(state: ShieldState) -> ShieldState:
    """Agent 4: Synthesizes all results into citizen advisory."""
    advisory = await run_advisory_agent(
        scam_result=state.get("scam_result"),
        network_result=state.get("network_result"),
        counterfeit_result=state.get("counterfeit_result")
    )
    return {**state, "advisory_result": advisory}


async def _noop():
    """Placeholder coroutine for skipped agents."""
    return None


# Build and compile the graph
def build_graph():
    graph = StateGraph(ShieldState)
    graph.add_node("parallel_analysis", parallel_analysis_node)
    graph.add_node("advisory", advisory_node)
    graph.set_entry_point("parallel_analysis")
    graph.add_edge("parallel_analysis", "advisory")
    graph.add_edge("advisory", END)
    return graph.compile()


shield_graph = build_graph()
