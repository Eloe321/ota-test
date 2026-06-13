"use client";

import { apiCall } from "@/lib/api-client";
import { EndpointCard } from "@/components/EndpointCard";

export default function RoutesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Routes</h1>
      <EndpointCard
        method="GET"
        path="/ota/routes"
        title="List assigned routes"
        description="Every route this OTA agency is allowed to sell on. These are the only (origin, destination) pairs that work in the Trips search."
        onRun={async () => await apiCall({ method: "GET", path: "/routes", group: "routes" })}
      />
    </div>
  );
}
