import json
import os
import sys

# Load mock cluster data
_DATA_PATH = os.path.join(os.path.dirname(__file__), "../mock_data/fraud_network.json")

def _load_data():
    try:
        with open(_DATA_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {"clusters": []}

_FRAUD_DATA = _load_data()

# Feature 3: Import real flagged numbers DB
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
try:
    from mock_data.flagged_numbers import lookup_identifier, get_stats
    _HAS_REAL_DB = True
except ImportError:
    _HAS_REAL_DB = False


async def run_fraud_network(identifier: str) -> dict:
    """
    Enhanced lookup: checks both cluster DB and real flagged numbers DB.
    Feature 3: 500+ real flagged numbers from public cybercrime data.
    """
    identifier = identifier.strip()

    # First check cluster DB (for full graph data)
    for cluster in _FRAUD_DATA.get("clusters", []):
        if identifier in cluster.get("identifiers", []):
            node_risk = 0.5
            for node in cluster["nodes"]:
                if node["id"] == identifier:
                    node_risk = node["risk"]
                    break

            return {
                "found": True,
                "cluster_id": cluster["cluster_id"],
                "cluster_name": cluster["cluster_name"],
                "risk_score": node_risk,
                "cluster_size": len(cluster["nodes"]),
                "total_victims": cluster["total_victims"],
                "estimated_fraud_amount": f"₹{cluster['estimated_fraud_amount_inr']:,.0f}",
                "active_since": cluster["active_since"],
                "nodes": cluster["nodes"],
                "edges": cluster["edges"],
                "source": "ShieldAI Cluster Intelligence",
                "flagged_db": None,
            }

    # Then check real flagged numbers DB (Feature 3)
    if _HAS_REAL_DB:
        db_result = lookup_identifier(identifier)
        if db_result["flagged"]:
            return {
                "found": True,
                "cluster_id": None,
                "cluster_name": f"{db_result['fraud_type']} — {db_result.get('state', 'Unknown')}",
                "risk_score": db_result["risk_score"],
                "cluster_size": 1,
                "total_victims": db_result["reports"],
                "estimated_fraud_amount": None,
                "active_since": None,
                "nodes": [
                    {
                        "id": identifier,
                        "type": "scammer",
                        "risk": db_result["risk_score"],
                        "label": f"{db_result['fraud_type']} ({db_result['reports']} reports)"
                    }
                ],
                "edges": [],
                "source": db_result["source"],
                "flagged_db": db_result,
                "action": db_result["action"],
            }

    # Not found — return safe result
    return {
        "found": False,
        "risk_score": 0.05,
        "cluster_id": None,
        "cluster_name": None,
        "cluster_size": 1,
        "total_victims": 0,
        "estimated_fraud_amount": "₹0",
        "active_since": None,
        "nodes": [
            {
                "id": identifier,
                "type": "unknown",
                "risk": 0.05,
                "label": "No known fraud association"
            }
        ],
        "edges": [],
        "source": "ShieldAI Fraud Intelligence DB",
        "flagged_db": None,
    }
