export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">OTA Test Console</h1>
        <p className="mt-1 text-sm text-slate-600">
          Exercises every endpoint in{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">
            /ota
          </code>{" "}
          on the api-v2 server (port 3002). Every call is logged in the API
          Console at the bottom of the screen — no browser devtools needed.
        </p>
      </header>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-sm font-semibold">1. Set your API key</h2>
        <p className="mt-1 text-xs text-slate-600">
          Paste a value from{" "}
          <code className="rounded bg-slate-100 px-1 font-mono text-[11px]">
            travel_agency.travel_agencies.api_key
          </code>{" "}
          (where <code className="font-mono">is_ota = true</code>) into the bar
          above. It&apos;s saved to localStorage and attached as the{" "}
          <code className="font-mono">Authorization: OTA-KEY &lt;api-key&gt;</code>{" "}
          header on every call.
        </p>
      </section>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-sm font-semibold">2. Walk the flow</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-slate-700">
          <li>
            <strong>Routes</strong> — confirm your agency has assigned routes.
          </li>
          <li>
            <strong>Trips</strong> — search by route + date.
          </li>
          <li>
            <strong>Booking · Prepare</strong> — get cabins/rates for a trip.
          </li>
          <li>
            <strong>Booking · Pricing</strong> — preview totals for a payload.
          </li>
          <li>
            <strong>Booking · Create</strong> — submit the final payload.
          </li>
          <li>
            <strong>Booking · List / Detail</strong> — verify persistence.
          </li>
          <li>
            <strong>Wallet</strong> — check balance, submit deposit/withdrawal
            requests.
          </li>
          <li>
            <strong>Booking Changes</strong> — refund-request, rebook (date),
            change cabin, and inspect request status. Rebook + cabin-change
            follow a preview → confirm pattern; preview is read-only, confirm
            atomically debits the wallet.
          </li>
        </ol>
      </section>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-sm font-semibold">Tips</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
          <li>
            The bottom drawer shows request + response JSON for every call,
            including a copy-as-cURL for documentation.
          </li>
          <li>
            Forms remember your last-entered values per session.
          </li>
          <li>
            If you see 401 Unauthorized, your API key is wrong or the agency
            doesn&apos;t have <code className="font-mono">is_ota = true</code>.
          </li>
        </ul>
      </section>
    </div>
  );
}
