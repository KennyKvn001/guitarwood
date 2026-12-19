# Copyright 2026 Earwood
"""Copy only the music data from Magic Chords replies.

Provider credentials and media references do not belong in the browser or in
the user's saved chord chart. Values are copied as sent: the frontend checks
their types.
"""

from collections.abc import Iterable
from typing import Any

CHART_FIELDS = ("duration", "key", "tempo", "time_signature")
SEGMENT_FIELDS = ("label", "start", "end")
MEASURE_FIELDS = ("start_time", "end_time", "meter")
PROGRESS_FIELDS = ("status", "progress_percentage")


def map_to_job_handle(job_id: str, data: dict[str, Any]) -> dict[str, Any]:
    return {"job_id": job_id, "status": data.get("status")}


def map_to_progress(data: dict[str, Any]) -> dict[str, Any]:
    return _pick(data, PROGRESS_FIELDS)


def map_to_chord_chart(data: dict[str, Any]) -> dict[str, Any]:
    lattice = data.get("measure_lattice")
    measures = lattice.get("measures") if isinstance(lattice, dict) else None
    return {
        **_pick(data, CHART_FIELDS),
        "segments": _pick_each(data.get("segments"), SEGMENT_FIELDS),
        "measure_lattice": {"measures": _pick_each(measures, MEASURE_FIELDS)},
    }


def _pick(source: object, fields: Iterable[str]) -> dict[str, Any]:
    if not isinstance(source, dict):
        return {}
    return {name: source[name] for name in fields if name in source}


def _pick_each(items: object, fields: Iterable[str]) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    return [_pick(item, fields) for item in items]
