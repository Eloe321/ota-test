"use client";

import { useState } from "react";
import { useApiStore, type ApiCall } from "@/lib/api-store";
import { asCurl } from "@/lib/api-client";
import { JsonViewer } from "./JsonViewer";
import { cn } from "@/lib/utils";

function methodColor(method: string) {
  switch (method) {
    case "GET":
      return "bg-emerald-100 text-emerald-700";
    case "POST":
      return "bg-blue-100 text-blue-700";
    case "PUT":
    case "PATCH":
      return "bg-amber-100 text-amber-700";
    case "DELETE":
      return "bg-rose-100 text-rose-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function statusColor(status: number) {
  if (status === 0) return "text-slate-500";
  if (status >= 200 && status < 300) return "text-emerald-600";
  if (status >= 400 && status < 500) return "text-amber-600";
  return "text-rose-600";
}

export function ApiConsole() {
  const open = useApiStore((s) => s.consoleOpen);
  const setOpen = useApiStore((s) => s.setConsoleOpen);
  const history = useApiStore((s) => s.callHistory);
  const clear = useApiStore((s) => s.clearHistory);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected: ApiCall | undefined =
    history.find((c) => c.id === selectedId) ?? history[0];

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-40 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-slate-700"
        >
          Open Console ({history.length})
        </button>
      )}

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex h-[45vh] flex-col border-t bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between border-b bg-slate-100 px-4 py-2">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">API Console</span>
              <span className="text-xs text-slate-500">
                {history.length} call{history.length === 1 ? "" : "s"}
              </span>
              <button
                onClick={clear}
                className="text-xs text-slate-500 underline hover:text-slate-700"
              >
                clear
              </button>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              ✕ close
            </button>
          </div>

          <div className="grid flex-1 grid-cols-[320px_1fr] overflow-hidden">
            <div className="overflow-y-auto border-r">
              {history.length === 0 && (
                <div className="p-4 text-sm text-slate-500">
                  No calls yet. Hit any endpoint to see it here.
                </div>
              )}
              {history.map((c) => {
                const active = (selected?.id ?? "") === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={cn(
                      "flex w-full flex-col items-start gap-0.5 border-b px-3 py-2 text-left text-xs hover:bg-slate-50",
                      active && "bg-slate-100",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 font-mono text-[10px] font-bold",
                          methodColor(c.method),
                        )}
                      >
                        {c.method}
                      </span>
                      <span className={cn("font-mono text-[10px] font-bold", statusColor(c.status))}>
                        {c.status || "ERR"}
                      </span>
                      <span className="text-slate-400">{c.durationMs}ms</span>
                    </div>
                    <div className="truncate font-mono text-[11px] text-slate-700">
                      {c.url}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(c.timestamp).toLocaleTimeString()}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="overflow-y-auto p-4">
              {!selected && (
                <div className="text-sm text-slate-500">Select a call from the left.</div>
              )}
              {selected && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 font-mono text-xs font-bold",
                        methodColor(selected.method),
                      )}
                    >
                      {selected.method}
                    </span>
                    <span className="font-mono text-xs">{selected.url}</span>
                    <span className={cn("font-mono text-xs font-bold", statusColor(selected.status))}>
                      {selected.status || "ERR"}
                    </span>
                    <span className="text-xs text-slate-500">{selected.durationMs}ms</span>
                  </div>

                  {selected.error && (
                    <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {selected.error}
                    </div>
                  )}

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Request
                      </div>
                      <JsonViewer
                        value={{
                          headers: selected.requestHeaders,
                          body: selected.requestBody ?? null,
                        }}
                      />
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Response
                      </div>
                      <JsonViewer value={selected.response} />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      cURL
                    </div>
                    <JsonViewer value={asCurl(selected)} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
