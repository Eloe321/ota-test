"use client";

import { useApiStore, type ApiCall } from "./api-store";

export type ApiClientOptions = {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  query?: Record<string, string | number | undefined | null>;
  body?: unknown;
  group?: string;
};

export type ApiClientResult<T = unknown> = {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
  call: ApiCall;
};

function buildQuery(query?: Record<string, string | number | undefined | null>) {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === "") continue;
    params.append(k, String(v));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function apiCall<T = unknown>(
  opts: ApiClientOptions,
): Promise<ApiClientResult<T>> {
  const state = useApiStore.getState();
  const apiKey = state.apiKey;

  const url = `/api/ota${opts.path}${buildQuery(opts.query)}`;
  const headers: Record<string, string> = {
    "content-type": "application/json",
    authorization: apiKey ? `OTA-KEY ${apiKey}` : "OTA-KEY (missing)",
  };

  const init: RequestInit = {
    method: opts.method,
    headers,
  };
  if (opts.body !== undefined && opts.method !== "GET") {
    init.body = JSON.stringify(opts.body);
  }

  const start = performance.now();
  let status = 0;
  let response: unknown = null;
  let error: string | null = null;

  try {
    const res = await fetch(url, init);
    status = res.status;
    const text = await res.text();
    try {
      response = text ? JSON.parse(text) : null;
    } catch {
      response = text;
    }
    if (!res.ok) {
      const anyResp = response as { message?: unknown };
      error =
        typeof anyResp === "object" && anyResp && "message" in anyResp
          ? String(anyResp.message)
          : `HTTP ${res.status}`;
    }
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const durationMs = Math.round(performance.now() - start);

  const call: ApiCall = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    method: opts.method,
    url,
    requestHeaders: headers,
    requestBody: opts.body,
    status,
    response,
    error: error ?? undefined,
    durationMs,
    timestamp: Date.now(),
  };

  state.addCall(call);
  if (opts.group) state.setLastCallForGroup(opts.group, call);

  return {
    ok: status >= 200 && status < 300,
    status,
    data: (response ?? null) as T | null,
    error,
    call,
  };
}

export function asCurl(call: ApiCall, baseUrl = "http://localhost:3002") {
  const realUrl = call.url.replace(/^\/api\/ota/, `${baseUrl}/ota`);
  const parts = [`curl -X ${call.method} '${realUrl}'`];
  for (const [k, v] of Object.entries(call.requestHeaders)) {
    parts.push(`  -H '${k}: ${v}'`);
  }
  if (call.requestBody !== undefined && call.method !== "GET") {
    parts.push(`  -d '${JSON.stringify(call.requestBody)}'`);
  }
  return parts.join(" \\\n");
}
