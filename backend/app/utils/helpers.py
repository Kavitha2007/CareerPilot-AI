import json
from typing import Any


def safe_json(obj: Any) -> Any:
    if isinstance(obj, str):
        try:
            return json.loads(obj)
        except json.JSONDecodeError:
            return obj
    return obj


def clamp(value: int, min_val: int = 0, max_val: int = 100) -> int:
    return max(min_val, min(max_val, value))


def calculate_readiness_score(
    current_skills: list[dict], required_skills: list[dict]
) -> int:
    if not required_skills:
        return 0

    current_map = {s["name"].lower(): s.get("level", 0) for s in current_skills}
    total_coverage = 0.0

    for req in required_skills:
        name = req["name"].lower()
        req_level = req.get("level", 70)
        curr_level = current_map.get(name, 0)
        total_coverage += min(curr_level / req_level, 1.0) if req_level > 0 else 1.0

    score = int((total_coverage / len(required_skills)) * 100)
    return clamp(score, 0, 100)
