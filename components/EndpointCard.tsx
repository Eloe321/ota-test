"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { JsonViewer } from "./JsonViewer";

type RunResult = {
  ok: boolean;
  status: number;
  data: unknown;
  error: string | null;
};

export function EndpointCard({
  method,
  path,
  title,
  description,
  form,
  onRun,
  children,
}: {
  method: "GET" | "POST";
  path: string;
  title: string;
  description?: string;
  form?: ReactNode;
  onRun: () => Promise<RunResult>;
  children?: ReactNode;
}) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  const run = async () => {
    setRunning(true);
    try {
      const r = await onRun();
      setResult(r);
    } finally {
      setRunning(false);
    }
  };

  const badgeColor =
    method === "GET" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700";

  return (
    <section className="rounded-lg border bg-white">
      <header className="flex items-start justify-between gap-3 border-b px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={cn("rounded px-2 py-0.5 font-mono text-[10px] font-bold", badgeColor)}>
              {method}
            </span>
            <span className="font-mono text-xs text-slate-700">{path}</span>
          </div>
          <h2 className="mt-1 text-base font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
        </div>
        <button
          onClick={run}
          disabled={running}
          className="shrink-0 rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {running ? "running…" : "Run"}
        </button>
      </header>

      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Params
          </div>
          <div className="space-y-3">{form ?? <div className="text-xs text-slate-400">no params</div>}</div>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Response
            {result && (
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 font-mono text-[10px]",
                  result.ok
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700",
                )}
              >
                {result.status || "ERR"}
              </span>
            )}
          </div>
          {!result && <div className="text-xs text-slate-400">No response yet.</div>}
          {result?.error && (
            <div className="mb-2 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {result.error}
            </div>
          )}
          {result && <JsonViewer value={result.data} />}
        </div>
      </div>

      {children && <div className="border-t px-4 py-3">{children}</div>}
    </section>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-slate-600">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-0.5 block text-[10px] text-slate-400">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-slate-500",
        props.className,
      )}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs outline-none focus:border-slate-500",
        props.className,
      )}
    />
  );
}
