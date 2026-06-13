"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function JsonViewer({
  value,
  className,
  collapsed = false,
}: {
  value: unknown;
  className?: string;
  collapsed?: boolean;
}) {
  const text =
    typeof value === "string"
      ? value
      : JSON.stringify(value, null, 2) ?? "null";

  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  };

  return (
    <div className={cn("relative rounded-md border bg-slate-900 text-slate-100", className)}>
      <button
        onClick={copy}
        className="absolute right-2 top-2 rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-100 hover:bg-slate-600"
      >
        {copied ? "copied" : "copy"}
      </button>
      <pre
        className={cn(
          "overflow-auto p-3 text-xs font-mono leading-relaxed",
          collapsed ? "max-h-40" : "max-h-[60vh]",
        )}
      >
        {text}
      </pre>
    </div>
  );
}
