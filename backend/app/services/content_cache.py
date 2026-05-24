"""
Persistent file-based cache for LLM-generated content.

Precomputed responses are stored as JSON files in the `.content_cache/`
directory. The content generation endpoints check this cache first before
calling the LLM, making demo walkthroughs instant.

Warm the cache with:  uv run python -m app.seed.warmup_cache
"""

from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
from typing import Any

_CACHE_DIR = Path(__file__).resolve().parent.parent.parent / ".content_cache"


def _cache_key(namespace: str, identifier: str) -> str:
    """Create a deterministic cache key."""
    raw = f"{namespace}:{identifier}"
    return hashlib.sha256(raw.encode()).hexdigest()[:16]


def _cache_path(namespace: str, identifier: str) -> Path:
    return _CACHE_DIR / namespace / f"{_cache_key(namespace, identifier)}.json"


def get_cached(namespace: str, identifier: str) -> dict[str, Any] | None:
    """Return cached JSON data or None if not found."""
    path = _cache_path(namespace, identifier)
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text())
    except (json.JSONDecodeError, OSError):
        return None


def set_cached(namespace: str, identifier: str, data: dict[str, Any]) -> None:
    """Persist data to the file cache."""
    path = _cache_path(namespace, identifier)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, default=str))


def clear_cache(namespace: str | None = None) -> int:
    """Delete cached files. If namespace is given, only clear that namespace."""
    count = 0
    target = _CACHE_DIR / namespace if namespace else _CACHE_DIR
    if not target.exists():
        return 0
    for f in target.rglob("*.json"):
        f.unlink()
        count += 1
    return count
