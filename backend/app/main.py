# Copyright 2026 Earwood
"""Builds the FastAPI app. Run with ``python -m app.main``."""

from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager

import httpx2
import uvicorn
from fastapi import FastAPI, Request, Response, status
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.provider import PROVIDER_URL, TIMEOUT_SECONDS, ChordProvider, MagicChordsClient
from app.routes import router
from app.service import ChordService
from app.settings import Settings

MAXIMUM_REQUEST_BYTES = 512

CallNext = Callable[[Request], Awaitable[Response]]


def create_app(settings: Settings, provider: ChordProvider | None = None) -> FastAPI:
    """Build the API.

    :param settings: the server settings.
    :param provider: replaces Magic Chords, for tests.
    :return: the FastAPI app.
    """

    @asynccontextmanager
    async def lifespan(server: FastAPI) -> AsyncIterator[None]:
        async with httpx2.AsyncClient(
            base_url=PROVIDER_URL, timeout=TIMEOUT_SECONDS
        ) as http:
            server.state.chord_service = ChordService(
                provider or MagicChordsClient(http), settings.submissions_per_hour
            )
            yield

    api = FastAPI(title="GuitarWood API", lifespan=lifespan)
    api.middleware("http")(limit_request_size)
    api.middleware("http")(add_security_headers)
    # The host check stops DNS rebinding when the server runs on a private address.
    api.add_middleware(
        TrustedHostMiddleware, allowed_hosts=list(settings.allowed_hosts)
    )
    api.include_router(router)
    return api


async def limit_request_size(request: Request, call_next: CallNext) -> Response:
    # Refuse large bodies before FastAPI reads them into memory.
    if request.method == "POST":
        length = request.headers.get("content-length", "")
        if not length.isdigit():
            return JSONResponse(
                {"detail": "Content-Length required"},
                status_code=status.HTTP_411_LENGTH_REQUIRED,
            )
        if int(length) > MAXIMUM_REQUEST_BYTES:
            return JSONResponse(
                {"detail": "Request body too large"},
                status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            )
    return await call_next(request)


async def add_security_headers(request: Request, call_next: CallNext) -> Response:
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


server_settings = Settings.from_environment()
app = create_app(server_settings)

if __name__ == "__main__":
    uvicorn.run(app, host=server_settings.host, port=server_settings.port)
