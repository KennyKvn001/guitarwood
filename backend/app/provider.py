# Copyright 2026 Earwood
"""HTTP client for the Magic Chords analysis service."""

import json
from dataclasses import dataclass, field
from typing import Any, Protocol

import httpx2
from fastapi import HTTPException, status

PROVIDER_URL = "https://magic-chords.dev"
SUBMIT_PATH = "/api/v1/analyze/url"
JOBS_PATH = "/api/v1/jobs"
TIMEOUT_SECONDS = 30
MAXIMUM_REPLY_BYTES = 12_000_000
DATA_STATUSES = {status.HTTP_200_OK, status.HTTP_201_CREATED, status.HTTP_202_ACCEPTED}


@dataclass(frozen=True)
class ProviderReply:

    status: int
    data: dict[str, Any] = field(default_factory=dict)
    retry_after: str | None = None

    @property
    def has_data(self) -> bool:
        return self.status in DATA_STATUSES


class ChordProvider(Protocol):
    async def submit(self, url: str) -> ProviderReply: ...

    async def progress(self, job_id: str) -> ProviderReply: ...

    async def result(self, job_id: str) -> ProviderReply: ...


class MagicChordsClient:
    """Calls Magic Chords. Every method raises HTTP 502 when the service fails."""

    def __init__(self, http: httpx2.AsyncClient) -> None:
        self._http = http

    async def submit(self, url: str) -> ProviderReply:
        return await self._request("POST", SUBMIT_PATH, {"url": url})

    async def progress(self, job_id: str) -> ProviderReply:
        return await self._request("GET", f"{JOBS_PATH}/{job_id}")

    async def result(self, job_id: str) -> ProviderReply:
        return await self._request("GET", f"{JOBS_PATH}/{job_id}/result")

    async def _request(
        self, method: str, path: str, body: dict[str, Any] | None = None
    ) -> ProviderReply:
        try:
            async with self._http.stream(method, path, json=body) as response:
                if response.status_code not in DATA_STATUSES:
                    return ProviderReply(
                        response.status_code,
                        retry_after=response.headers.get("retry-after"),
                    )
                content = await _read_limited(response)
        except httpx2.HTTPError as error:
            raise _unavailable() from error
        try:
            data = json.loads(content)
        except ValueError as error:
            raise _unavailable() from error
        return ProviderReply(
            response.status_code, data if isinstance(data, dict) else {}
        )


async def _read_limited(response: httpx2.Response) -> bytes:
    content = bytearray()
    async for chunk in response.aiter_bytes():
        content += chunk
        if len(content) > MAXIMUM_REPLY_BYTES:
            raise _unavailable()
    return bytes(content)


def _unavailable() -> HTTPException:
    return HTTPException(status.HTTP_502_BAD_GATEWAY, "Chord service unavailable")
