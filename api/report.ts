const STATION_URL =
  process.env.FOREMAN_STATION_URL ?? "https://eve-triage-station.vercel.app";

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "cache-control": "no-store",
    },
  });
}

interface ReportPayload {
  title?: unknown;
  body?: unknown;
  autoTriage?: unknown;
}

export async function POST(request: Request): Promise<Response> {
  let payload: ReportPayload;
  try {
    payload = (await request.json()) as ReportPayload;
  } catch {
    return json({ ok: false, error: "Invalid JSON request body." }, 400);
  }

  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const body = typeof payload.body === "string" ? payload.body.trim() : "";
  const autoTriage =
    typeof payload.autoTriage === "boolean" ? payload.autoTriage : true;

  if (!title || !body) {
    return json(
      { ok: false, error: "Both 'title' and 'body' are required." },
      400,
    );
  }

  try {
    const upstream = await fetch(`${STATION_URL}/api/station/tasks`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        title: title.slice(0, 300),
        body: body.slice(0, 20000),
        autoTriage,
      }),
    });

    const data = (await upstream.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!upstream.ok) {
      return json(
        {
          ok: false,
          error:
            (typeof data?.error === "string" && data.error) ||
            `Foreman Triage Station returned HTTP ${upstream.status}.`,
          upstreamStatus: upstream.status,
        },
        502,
      );
    }

    return json(
      {
        ok: true,
        task: data?.task ?? null,
        stationUrl: STATION_URL,
      },
      201,
    );
  } catch (error) {
    return json(
      {
        ok: false,
        error:
          error instanceof Error
            ? `Failed to reach Foreman Triage Station: ${error.message}`
            : "Failed to reach Foreman Triage Station.",
      },
      502,
    );
  }
}
