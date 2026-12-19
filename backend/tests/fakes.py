# Copyright 2026 Earwood
"""Test double for the Magic Chords client."""

import asyncio

from app.provider import ProviderReply

PUBLIC_URL = "https://www.youtube.com/watch?v=abcde123456"
OTHER_URL = "https://www.youtube.com/watch?v=zyxwv654321"


def queued(job_id: str = "test_song") -> ProviderReply:
    return ProviderReply(202, {"job_id": job_id, "status": "processing", "x": "omit"})


class FakeProvider:
    """Replays prepared replies. An exception in ``submissions`` is raised."""

    def __init__(
        self,
        submissions: list[ProviderReply | Exception],
        progress: ProviderReply | None = None,
        result: ProviderReply | None = None,
    ) -> None:
        self._submissions = submissions
        self._progress = progress
        self._result = result
        self.submitted: list[str] = []

    async def submit(self, url: str) -> ProviderReply:
        self.submitted.append(url)
        # Yield once so concurrent submissions overlap, as real requests do.
        await asyncio.sleep(0)
        reply = self._submissions[len(self.submitted) - 1]
        if isinstance(reply, Exception):
            raise reply
        return reply

    async def progress(self, _job_id: str) -> ProviderReply:
        assert self._progress is not None, "No progress reply prepared"
        return self._progress

    async def result(self, _job_id: str) -> ProviderReply:
        assert self._result is not None, "No result reply prepared"
        return self._result
