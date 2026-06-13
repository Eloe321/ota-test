"use client";

import { useApiStore } from "@/lib/api-store";
import { useState } from "react";

export function ApiKeyBar() {
  const apiKey = useApiStore((s) => s.apiKey);
  const setApiKey = useApiStore((s) => s.setApiKey);
  const [draft, setDraft] = useState(apiKey);
  const [saved, setSaved] = useState(false);

  const onSave = () => {
    setApiKey(draft.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  };

  const masked = apiKey
    ? `${apiKey.slice(0, 4)}…${apiKey.slice(-4)}`
    : "(not set)";

  return (
    <div className="sticky top-0 z-40 border-b bg-white px-4 py-2.5">
      <div className="flex items-center gap-3">
        <span
          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
          title="Sent as: Authorization: OTA-KEY <api-key>"
        >
          OTA-KEY
        </span>
        <input
          type="password"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Paste OTA agency api_key"
          className="flex-1 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-sm outline-none focus:border-slate-500 focus:bg-white"
        />
        <button
          onClick={onSave}
          className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          {saved ? "saved" : "save"}
        </button>
        <span className="text-xs text-slate-500">active: <span className="font-mono">{masked}</span></span>
      </div>
    </div>
  );
}
