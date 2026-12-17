// Copyright 2026 Earwood
import { request } from "node:https";

const service = "https://magic-chords.dev";
const submitPath = "/api/v1/analyze/url";
const jobRoute = /^\/api\/v1\/jobs\/([A-Za-z0-9_-]{1,160})(\/result)?$/;
const publicVideo = /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/;
const maximumRequest = 512;
const maximumResult = 12_000_000;
const timeout = 30_000;
const lease = 15 * 60_000;
const success = 200;
const accepted = 202;
const created = 201;
const hasData = (code) => [success, accepted, created].includes(code);
const ended = new Set(["failed", "cancelled", "error"]);
const empty = (status) => ({ status, data: {} });

async function readJson(stream, maximum) {
  let size = 0;
  const chunks = [];
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > maximum) {
      throw new RangeError("Message too large");
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function send(path, body) {
  const payload = body && JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const outgoing = request(
      new URL(path, service),
      {
        method: payload ? "POST" : "GET",
        headers: payload
          ? {
              "content-type": "application/json",
              "content-length": Buffer.byteLength(payload),
            }
          : {},
        signal: AbortSignal.timeout(timeout),
      },
      (reply) => {
        const status = reply.statusCode;
        if (!hasData(status)) {
          reply.resume();
          resolve({
            ...empty(status),
            retryAfter: reply.headers["retry-after"],
          });
          return;
        }
        readJson(reply, maximumResult).then(
          (data) => resolve({ status, data }),
          reject,
        );
      },
    );
    outgoing.on("error", reject);
    outgoing.end(payload);
  });
}

// Return musical annotations only. Provider credentials and media references
// do not belong in the browser or in the user's saved chord chart.
function annotations(data) {
  const { duration, key, tempo, time_signature, segments, measure_lattice } =
    data;
  return {
    duration,
    key,
    tempo,
    time_signature,
    segments: Array.isArray(segments)
      ? segments.map(({ label, start, end }) => ({ label, start, end }))
      : [],
    measure_lattice: {
      measures: Array.isArray(measure_lattice?.measures)
        ? measure_lattice.measures.map(({ start_time, end_time, meter }) => ({
            start_time,
            end_time,
            meter,
          }))
        : [],
    },
  };
}

export function createChordService(forward = send) {
  const jobs = new Map();
  const pending = new Map();

  async function startJob(url) {
    const reply = await forward(submitPath, { url });
    if (!hasData(reply.status)) {
      return reply;
    }
    // The provider queues work with HTTP 202. Our generated client expects
    // the local endpoint to return a 200 envelope with the job handle.
    const { job_id, status } = reply.data ?? {};
    if (typeof job_id !== "string" || !/^[A-Za-z0-9_-]{1,160}$/.test(job_id)) {
      return empty(502);
    }
    jobs.set(job_id, { url, expires: Date.now() + lease });
    return { status: success, data: { job_id, status } };
  }
  function forget(id) {
    const entry = jobs.get(id);
    if (entry) {
      jobs.delete(id);
      pending.delete(entry.url);
    }
  }
  return async function serveChords(input) {
    const route = input.url;
    const current = Date.now();
    for (const [job, { expires }] of jobs) {
      if (expires < current) {
        forget(job);
      }
    }
    if (route === submitPath && input.method === "POST") {
      if (input.headers["content-type"] !== "application/json") {
        return empty(415);
      }
      const body = await readJson(input, maximumRequest).catch(() => null);
      if (typeof body?.url !== "string" || !publicVideo.test(body.url)) {
        return empty(400);
      }
      // Reopening a lesson while analysis runs must not submit the same
      // public video twice or charge a second request against the quota.
      const previous = pending.get(body.url);
      if (previous) {
        return previous;
      }
      const job = startJob(body.url);
      pending.set(body.url, job);
      let queued = false;
      try {
        const result = await job;
        queued = result.status === success;
        return result;
      } finally {
        if (!queued) {
          pending.delete(body.url);
        }
      }
    }
    const match = jobRoute.exec(route);
    if (input.method !== "GET" || !match || !jobs.has(match[1])) {
      return empty(404);
    }
    const reply = await forward(route);
    if (
      reply.status === 404 ||
      reply.status === 410 ||
      ended.has(reply.data?.status)
    ) {
      forget(match[1]);
    }
    if (!hasData(reply.status)) {
      return reply;
    }
    if (match[2]) {
      if (reply.status === accepted) {
        return empty(409);
      }
      return { status: 200, data: annotations(reply.data) };
    }
    const { status, progress_percentage } = reply.data;
    return { status: 200, data: { status, progress_percentage } };
  };
}

export function createChordMiddleware() {
  const serveChords = createChordService();
  return async function chordMiddleware(input, output, next) {
    if (!input.url?.startsWith("/api/")) {
      next();
      return;
    }
    const port = input.socket.localPort;
    const host = input.headers.host;
    const addresses = [
      "127.0.0.1:" + port,
      "localhost:" + port,
      "[::1]:" + port,
    ];
    output.setHeader("Cache-Control", "no-store");
    // A different site must not be able to spend the user's analysis quota.
    const origin = input.headers.origin;
    if (
      !addresses.includes(host) ||
      (input.headers["x-guitarwood"] ?? input.headers["x-earwood"]) !==
        "chords" ||
      ((origin || input.method === "POST") && origin !== "http://" + host) ||
      (input.headers["sec-fetch-site"] &&
        input.headers["sec-fetch-site"] !== "same-origin")
    ) {
      output.writeHead(404).end();
      return;
    }
    output.setHeader("Content-Type", "application/json");
    try {
      const reply = await serveChords(input);
      if (reply.retryAfter) {
        output.setHeader("Retry-After", reply.retryAfter);
      }
      output.writeHead(reply.status).end(JSON.stringify(reply.data));
    } catch {
      output.writeHead(502).end("{}");
    }
  };
}
