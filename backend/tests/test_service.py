# Copyright 2026 Earwood
import asyncio

import pytest
from fastapi import HTTPException

from app.provider import ProviderReply
from app.service import ChordService
from tests.fakes import OTHER_URL, PUBLIC_URL, FakeProvider, queued

SUBMISSIONS_PER_HOUR = 60


def test_submit_same_video_twice_reuses_job_and_keeps_only_music_data():
    provider = FakeProvider(
        [queued()],
        progress=ProviderReply(200, {"status": "complete", "progress_percentage": 100}),
        result=ProviderReply(
            200,
            {
                "key": "C",
                "tempo": 96,
                "other": "omit",
                "segments": [{"label": "C", "start": 0, "end": 10, "x": "omit"}],
            },
        ),
    )

    async def scenario() -> None:
        service = ChordService(provider, SUBMISSIONS_PER_HOUR)
        first, second = await asyncio.gather(
            service.submit(PUBLIC_URL), service.submit(PUBLIC_URL)
        )
        assert provider.submitted == [PUBLIC_URL]
        assert first == second == {"job_id": "test_song", "status": "processing"}
        progress = await service.get_progress("test_song")
        assert progress == {"status": "complete", "progress_percentage": 100}
        chart = await service.get_result("test_song")
        assert chart == {
            "key": "C",
            "tempo": 96,
            "segments": [{"label": "C", "start": 0, "end": 10}],
            "measure_lattice": {"measures": []},
        }

    asyncio.run(scenario())


def test_get_progress_unknown_job_raises_not_found():
    service = ChordService(FakeProvider([]), SUBMISSIONS_PER_HOUR)

    with pytest.raises(HTTPException) as refused:
        asyncio.run(service.get_progress("test_song"))
    assert refused.value.status_code == 404


def test_get_progress_failed_job_forgets_job_so_the_video_can_be_retried():
    provider = FakeProvider(
        [queued(), ProviderReply(429, retry_after="5")],
        progress=ProviderReply(200, {"status": "failed"}),
    )

    async def scenario() -> None:
        service = ChordService(provider, SUBMISSIONS_PER_HOUR)
        await service.submit(PUBLIC_URL)
        assert (await service.get_progress("test_song"))["status"] == "failed"
        with pytest.raises(HTTPException) as refused:
            await service.submit(PUBLIC_URL)
        assert refused.value.status_code == 429
        assert refused.value.headers == {"Retry-After": "5"}
        with pytest.raises(HTTPException) as unknown:
            await service.get_progress("test_song")
        assert unknown.value.status_code == 404

    asyncio.run(scenario())


def test_get_result_job_still_running_raises_conflict():
    provider = FakeProvider([queued()], result=ProviderReply(202, {}))

    async def scenario() -> None:
        service = ChordService(provider, SUBMISSIONS_PER_HOUR)
        await service.submit(PUBLIC_URL)
        with pytest.raises(HTTPException) as running:
            await service.get_result("test_song")
        assert running.value.status_code == 409

    asyncio.run(scenario())


def test_submit_over_hourly_limit_raises_too_many_requests_with_retry_time():
    provider = FakeProvider([queued("first"), queued("second")])

    async def scenario() -> None:
        service = ChordService(provider, submissions_per_hour=1)
        await service.submit(PUBLIC_URL)
        with pytest.raises(HTTPException) as limited:
            await service.submit(OTHER_URL)
        assert limited.value.status_code == 429
        assert int(limited.value.headers["Retry-After"]) > 0
        assert provider.submitted == [PUBLIC_URL]

    asyncio.run(scenario())


def test_submit_invalid_job_id_from_provider_raises_bad_gateway():
    service = ChordService(FakeProvider([queued("../escape")]), SUBMISSIONS_PER_HOUR)

    with pytest.raises(HTTPException) as invalid:
        asyncio.run(service.submit(PUBLIC_URL))
    assert invalid.value.status_code == 502
