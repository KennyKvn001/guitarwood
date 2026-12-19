# Copyright 2026 Earwood
from collections.abc import Iterator

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.main import create_app
from app.settings import Settings
from tests.fakes import PUBLIC_URL, FakeProvider, queued

ANALYZE = "/api/v1/analyze/url"
APP_HEADERS = {"x-guitarwood": "chords"}
BASE_URL = "https://api.example.com"


def open_client(provider: FakeProvider) -> TestClient:
    settings = Settings(allowed_hosts=("api.example.com",))
    return TestClient(create_app(settings, provider), base_url=BASE_URL)


@pytest.fixture
def client() -> Iterator[TestClient]:
    with open_client(FakeProvider([queued()])) as opened:
        yield opened


def test_request_chords_public_video_returns_job_handle(client: TestClient):
    reply = client.post(ANALYZE, json={"url": PUBLIC_URL}, headers=APP_HEADERS)

    assert reply.status_code == 200
    assert reply.json() == {"job_id": "test_song", "status": "processing"}
    assert reply.headers["cache-control"] == "no-store"
    assert reply.headers["x-content-type-options"] == "nosniff"


def test_request_chords_other_link_returns_validation_error(client: TestClient):
    reply = client.post(
        ANALYZE, json={"url": "https://other.invalid/song"}, headers=APP_HEADERS
    )

    assert reply.status_code == 422


def test_request_chords_body_over_limit_returns_content_too_large(client: TestClient):
    body = {"url": PUBLIC_URL, "padding": "x" * 600}

    assert client.post(ANALYZE, json=body, headers=APP_HEADERS).status_code == 413


def test_request_chords_without_app_header_returns_not_found(client: TestClient):
    assert client.post(ANALYZE, json={"url": PUBLIC_URL}).status_code == 404


def test_request_chords_cross_site_fetch_returns_not_found(client: TestClient):
    headers = {**APP_HEADERS, "sec-fetch-site": "cross-site"}

    assert (
        client.post(ANALYZE, json={"url": PUBLIC_URL}, headers=headers).status_code
        == 404
    )


def test_request_chords_unknown_host_returns_bad_request():
    with TestClient(
        create_app(Settings(), FakeProvider([queued()])),
        base_url="https://evil.example",
    ) as other:
        reply = other.post(ANALYZE, json={"url": PUBLIC_URL}, headers=APP_HEADERS)

    assert reply.status_code == 400


def test_request_chords_provider_fails_returns_bad_gateway():
    unavailable = HTTPException(502, "Chord service unavailable")
    with open_client(FakeProvider([unavailable])) as failing:
        reply = failing.post(ANALYZE, json={"url": PUBLIC_URL}, headers=APP_HEADERS)

    assert reply.status_code == 502


def test_get_chord_result_unknown_job_returns_not_found(client: TestClient):
    assert (
        client.get("/api/v1/jobs/nope/result", headers=APP_HEADERS).status_code == 404
    )
