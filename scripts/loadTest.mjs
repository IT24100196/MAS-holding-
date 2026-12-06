import { performance } from "node:perf_hooks";

const target = process.argv[2] ?? "https://mas-holding.vercel.app";
const users = Number(process.argv[3] ?? 88);

async function run(label, request) {
  const startedAt = performance.now();
  const results = await Promise.all(
    Array.from({ length: users }, async (_, index) => {
      const requestStartedAt = performance.now();

      try {
        const response = await request(index);
        await response.arrayBuffer();
        return {
          ok: response.ok,
          status: response.status,
          duration: performance.now() - requestStartedAt,
        };
      } catch (error) {
        return {
          ok: false,
          status: 0,
          duration: performance.now() - requestStartedAt,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }),
  );

  const durations = results.map(({ duration }) => duration).sort((a, b) => a - b);
  const percentile = (value) =>
    durations[Math.min(durations.length - 1, Math.ceil(durations.length * value) - 1)];
  const statuses = Object.fromEntries(
    [...new Set(results.map(({ status }) => status))].map((status) => [
      status,
      results.filter((result) => result.status === status).length,
    ]),
  );

  console.log(
    JSON.stringify(
      {
        label,
        requests: results.length,
        successes: results.filter(({ ok }) => ok).length,
        statuses,
        minimumMs: Math.round(durations[0]),
        medianMs: Math.round(percentile(0.5)),
        p95Ms: Math.round(percentile(0.95)),
        maximumMs: Math.round(durations.at(-1)),
        wallTimeMs: Math.round(performance.now() - startedAt),
        errors: [...new Set(results.flatMap(({ error }) => (error ? [error] : [])))],
      },
      null,
      2,
    ),
  );
}

const runId = Date.now();
const headers = { "user-agent": "MAS-capacity-check/1.0" };

await run(`${users} concurrent page opens`, (index) =>
  fetch(`${target}/?loadtest=${runId}-${index}`, { headers }),
);

await run(`${users} concurrent read-only status checks`, (index) =>
  fetch(`${target}/api/report-status`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({
      participantName: `capacity-check-${index}`,
      pickedNumber: 0,
      assignedEmployeeId: "none",
      revealToken: `capacity-check-${runId}-${index}`,
    }),
  }),
);
