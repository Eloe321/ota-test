const API_TARGET =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3002";
const OTA_PROXY_TIMEOUT_MS = 120_000;

export const dynamic = "force-dynamic";
export const maxDuration = 120;

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function copyHeader(
  source: Headers,
  target: Headers,
  name: string,
): void {
  const value = source.get(name);
  if (value) target.set(name, value);
}

async function proxy(request: Request, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const encodedPath = path.map((part) => encodeURIComponent(part)).join("/");
  const upstreamUrl = `${API_TARGET.replace(/\/$/, "")}/ota/${encodedPath}${incomingUrl.search}`;

  const requestHeaders = new Headers();
  copyHeader(request.headers, requestHeaders, "accept");
  copyHeader(request.headers, requestHeaders, "authorization");
  copyHeader(request.headers, requestHeaders, "content-type");
  copyHeader(request.headers, requestHeaders, "idempotency-key");

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers: requestHeaders,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(OTA_PROXY_TIMEOUT_MS),
    });

    const responseHeaders = new Headers();
    copyHeader(upstream.headers, responseHeaders, "content-type");
    copyHeader(upstream.headers, responseHeaders, "location");
    responseHeaders.set("cache-control", "no-store");

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    const timedOut =
      error instanceof DOMException && error.name === "TimeoutError";
    return Response.json(
      {
        status: "error",
        message: timedOut
          ? "The OTA API did not respond within 120 seconds"
          : "The OTA API proxy could not reach the upstream service",
      },
      { status: timedOut ? 504 : 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
