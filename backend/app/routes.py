# Copyright 2026 Earwood
"""REST routes. Each route makes one service call."""

from typing import Annotated, Any

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel, Field

from app.service import ChordService

APP_HEADER_VALUE = "chords"
PUBLIC_VIDEO_PATTERN = r"^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}$"


class VideoRequest(BaseModel):
    url: Annotated[str, Field(pattern=PUBLIC_VIDEO_PATTERN)]


def require_app_request(
    x_guitarwood: Annotated[str | None, Header()] = None,
    sec_fetch_site: Annotated[str | None, Header()] = None,
) -> None:
    # A different site must not be able to spend the analysis quota. The custom
    # header forces a CORS preflight that this server never approves, so only
    # same-origin pages (through the frontend's /api proxy) can call it.
    if x_guitarwood != APP_HEADER_VALUE or sec_fetch_site not in (None, "same-origin"):
        raise HTTPException(status.HTTP_404_NOT_FOUND)


def get_chord_service(request: Request) -> ChordService:
    return request.app.state.chord_service


InjectedChordService = Annotated[ChordService, Depends(get_chord_service)]

router = APIRouter(prefix="/api/v1", dependencies=[Depends(require_app_request)])


@router.post("/analyze/url", operation_id="requestChords")
async def request_chords(
    video: VideoRequest, service: InjectedChordService
) -> dict[str, Any]:
    return await service.submit(video.url)


@router.get("/jobs/{job_id}", operation_id="getChordProgress")
async def get_chord_progress(
    job_id: str, service: InjectedChordService
) -> dict[str, Any]:
    return await service.get_progress(job_id)


@router.get("/jobs/{job_id}/result", operation_id="getChordResult")
async def get_chord_result(
    job_id: str, service: InjectedChordService
) -> dict[str, Any]:
    return await service.get_result(job_id)
