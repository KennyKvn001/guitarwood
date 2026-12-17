// Copyright 2026 GuitarWood
import { strict as assert } from "node:assert";
import { Readable } from "node:stream";
import { test } from "node:test";
import { createChordService } from "./chordService.mjs";
const publicUrl = "https://www.youtube.com/watch?v=abcde123456";
const analyze = "/api/v1/analyze/url";
const job = "/api/v1/jobs/test_song";
function submit(url = publicUrl) {
  return Object.assign(Readable.from([Buffer.from(JSON.stringify({ url }))]), {
    url: analyze,
    method: "POST",
    headers: { "content-type": "application/json" },
  });
}
function read(url) {
  return { method: "GET", url };
}
test("accepts queued HTTP 202 submissions, reuses the job and returns only the music annotations", async () => {
  let submissions = 0;
  const service = createChordService(async (path, body) => {
    if (path === analyze) {
      submissions++;
      assert.deepEqual(body, { url: publicUrl });
      return {
        status: 202,
        data: { job_id: "test_song", status: "processing", internal: "omit" },
      };
    }
    if (path === job) {
      return {
        status: 200,
        data: { status: "complete", progress_percentage: 100 },
      };
    }
    assert.equal(path, job + "/result");
    return {
      status: 200,
      data: {
        duration: 10,
        key: "C",
        tempo: 96,
        other: "omit",
        segments: [{ label: "C", start: 0, end: 10, unrelated: "omit" }],
      },
    };
  });
  const [first, second] = await Promise.all([
    service(submit()),
    service(submit()),
  ]);
  assert.equal(submissions, 1);
  assert.deepEqual(first, {
    status: 200,
    data: { job_id: "test_song", status: "processing" },
  });
  assert.deepEqual(first, second);
  assert.equal((await service(read(job))).data.status, "complete");
  const result = await service(read(job + "/result"));
  assert.deepEqual(result.data.segments, [{ label: "C", start: 0, end: 10 }]);
  assert.equal(result.data.other, undefined);
});
test("drops failed jobs for retry, handles limits and refuses unknown jobs or untrusted links", async () => {
  let submissions = 0;
  const service = createChordService(async (path) => {
    if (path === analyze) {
      submissions++;
      return submissions === 1
        ? { status: 200, data: { job_id: "test_song", status: "processing" } }
        : { status: 429, retryAfter: "5", data: {} };
    }
    return { status: 200, data: { status: "failed" } };
  });
  assert.equal((await service(read(job))).status, 404);
  assert.equal(
    (await service(submit("https://other.invalid/song"))).status,
    400,
  );
  assert.equal((await service(submit())).status, 200);
  assert.equal((await service(read(job))).data.status, "failed");
  assert.equal((await service(submit())).status, 429);
  assert.equal((await service(read(job))).status, 404);
});
