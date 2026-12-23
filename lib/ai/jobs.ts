import { fetchAiGet, fetchAiJson } from "@/lib/ai/client";
import { asRecord } from "@/lib/ai/json";

export type AgentJob = {
  id: string;
  kind: string;
  status: string;
  result: Record<string, unknown> | null;
  error: string | null;
};

export type AgentJobStats = {
  workers: number;
  total: number;
  queued: number;
  running: number;
  done: number;
  error: number;
};

function parseJob(payload: unknown): AgentJob {
  const root = asRecord(payload) ?? {};
  const id = typeof root.id === "string" ? root.id.trim() : "";
  if (!id) throw new Error("AI job returned an empty id");
  return {
    id,
    kind: typeof root.kind === "string" ? root.kind : "agent",
    status: typeof root.status === "string" ? root.status : "",
    result: asRecord(root.result),
    error:
      typeof root.error === "string" && root.error.trim()
        ? root.error.trim()
        : null,
  };
}

/** Call deckva_ai `POST /jobs`. */
export async function enqueueAgentJob(
  body: Record<string, unknown>,
): Promise<AgentJob> {
  const payload = await fetchAiJson("/jobs", body, {
    timeoutMs: 30_000,
    label: "Generation queue",
  });
  return parseJob(payload);
}

/** Call deckva_ai `GET /jobs/{id}`. */
export async function getAgentJob(jobId: string): Promise<AgentJob> {
  const id = jobId.trim();
  if (!id) throw new Error("Missing generation job id");
  const payload = await fetchAiGet(`/jobs/${encodeURIComponent(id)}`, {
    timeoutMs: 30_000,
    label: "Generation job",
  });
  return parseJob(payload);
}

/** Call deckva_ai `GET /jobs/stats`. */
export async function getAgentJobStats(): Promise<AgentJobStats> {
  const payload = await fetchAiGet("/jobs/stats", {
    timeoutMs: 15_000,
    label: "Generation queue stats",
  });
  const root = asRecord(payload) ?? {};
  const num = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  return {
    workers: num(root.workers),
    total: num(root.total),
    queued: num(root.queued),
    running: num(root.running),
    done: num(root.done),
    error: num(root.error),
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Enqueue `/jobs` and wait until the agent result is ready. */
export async function runAgentJob(
  body: Record<string, unknown>,
  timeoutMs: number,
): Promise<Record<string, unknown>> {
  const started = Date.now();
  let job = await enqueueAgentJob(body);
  while (Date.now() - started < timeoutMs) {
    if (job.status === "done") {
      if (!job.result) throw new Error("Generation job returned an empty result");
      return job.result;
    }
    if (job.status === "error") {
      throw new Error(job.error || "Generation job failed");
    }
    await sleep(1500);
    job = await getAgentJob(job.id);
  }
  throw new Error("Generation timed out");
}
