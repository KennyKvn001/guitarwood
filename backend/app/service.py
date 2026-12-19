# Copyright 2026 Earwood
"""Business rules for YouTube chord analysis."""

import asyncio
import math
import re
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any

from fastapi import HTTPException, status

from app.mapper import map_to_chord_chart, map_to_job_handle, map_to_progress
from app.provider import ChordProvider, ProviderReply

JOB_ID = re.compile(r"[A-Za-z0-9_-]{1,160}")
LEASE_SECONDS = 15 * 60
HOUR_SECONDS = 60 * 60
GONE_STATUSES = {status.HTTP_404_NOT_FOUND, status.HTTP_410_GONE}
ENDED_STATES = {"failed", "cancelled", "error"}


@dataclass(frozen=True)
class Job:
    url: str
    expires: float


class ChordService:
    """Starts analysis jobs, tracks the jobs this server owns and limits new ones."""

    def __init__(
        self,
        provider: ChordProvider,
        submissions_per_hour: int,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._provider = provider
        self._submissions_per_hour = submissions_per_hour
        self._clock = clock
        self._jobs: dict[str, Job] = {}
        self._pending: dict[str, asyncio.Task[dict[str, Any]]] = {}
        self._window_start: float | None = None
        self._submitted = 0

    async def submit(self, url: str) -> dict[str, Any]:
        """Start analysis of a public YouTube video.

        :param url: the canonical watch URL, already validated.
        :return: the job handle with ``job_id`` and ``status``.
        :raises HTTPException: 429 over the hourly limit, the provider's status
            when it refuses, or 502 when it fails.
        """
        self._forget_expired()
        # Reopening a lesson while analysis runs must not submit the same
        # public video twice or charge a second request against the quota.
        running = self._pending.get(url)
        if running is None:
            self._take_quota()
            running = asyncio.create_task(self._start_job(url))
            running.add_done_callback(lambda task: self._release_failed(url, task))
            self._pending[url] = running
        # Shield the job so a visitor who leaves does not cancel it for the others.
        return await asyncio.shield(running)

    async def get_progress(self, job_id: str) -> dict[str, Any]:
        """Return the status and progress of a job this server started.

        :param job_id: the provider's job id.
        :return: ``status`` and ``progress_percentage`` as the provider sent them.
        :raises HTTPException: 404 for unknown jobs, the provider's status when it
            refuses, or 502 when it fails.
        """
        reply = await self._read_job(job_id, self._provider.progress)
        return map_to_progress(reply.data)

    async def get_result(self, job_id: str) -> dict[str, Any]:
        """Return the chords of a finished job this server started.

        :param job_id: the provider's job id.
        :return: the chord chart with music data only.
        :raises HTTPException: 404 for unknown jobs, 409 while the job runs, the
            provider's status when it refuses, or 502 when it fails.
        """
        reply = await self._read_job(job_id, self._provider.result)
        if reply.status == status.HTTP_202_ACCEPTED:
            raise HTTPException(status.HTTP_409_CONFLICT, "Analysis still running")
        return map_to_chord_chart(reply.data)

    async def _start_job(self, url: str) -> dict[str, Any]:
        reply = await self._provider.submit(url)
        _ensure_data(reply)
        job_id = reply.data.get("job_id")
        if not isinstance(job_id, str) or not JOB_ID.fullmatch(job_id):
            raise HTTPException(
                status.HTTP_502_BAD_GATEWAY, "Invalid job from chord service"
            )
        self._jobs[job_id] = Job(url, self._clock() + LEASE_SECONDS)
        return map_to_job_handle(job_id, reply.data)

    async def _read_job(
        self, job_id: str, fetch: Callable[[str], Awaitable[ProviderReply]]
    ) -> ProviderReply:
        self._forget_expired()
        if job_id not in self._jobs:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown job")
        reply = await fetch(job_id)
        if reply.status in GONE_STATUSES or reply.data.get("status") in ENDED_STATES:
            self._forget(job_id)
        _ensure_data(reply)
        return reply

    # shortcut: one limit shared by all visitors, so one heavy user can use it up.
    # Count per visitor once the hosting proxy reports a trusted client address.
    def _take_quota(self) -> None:
        now = self._clock()
        if self._window_start is None or now - self._window_start >= HOUR_SECONDS:
            self._window_start = now
            self._submitted = 0
        if self._submitted >= self._submissions_per_hour:
            wait = max(1, math.ceil(self._window_start + HOUR_SECONDS - now))
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                "Hourly analysis limit reached",
                headers={"Retry-After": str(wait)},
            )
        self._submitted += 1

    def _release_failed(self, url: str, task: asyncio.Task[dict[str, Any]]) -> None:
        if task.cancelled() or task.exception() is not None:
            self._pending.pop(url, None)

    def _forget_expired(self) -> None:
        now = self._clock()
        expired = [job_id for job_id, job in self._jobs.items() if job.expires < now]
        for job_id in expired:
            self._forget(job_id)

    def _forget(self, job_id: str) -> None:
        job = self._jobs.pop(job_id, None)
        if job is not None:
            self._pending.pop(job.url, None)


def _ensure_data(reply: ProviderReply) -> None:
    if reply.has_data:
        return
    # Pass the provider's refusal on, so the frontend can wait for Retry-After.
    is_error = reply.status >= status.HTTP_400_BAD_REQUEST
    raise HTTPException(
        reply.status if is_error else status.HTTP_502_BAD_GATEWAY,
        "Chord service refused the request",
        headers={"Retry-After": reply.retry_after} if reply.retry_after else None,
    )
