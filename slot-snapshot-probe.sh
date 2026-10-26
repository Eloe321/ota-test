#!/usr/bin/env bash
# Slot-allocation snapshot probe — run on YOUR machine (reaches localhost:3000 + client-db).
# Goal: determine whether a trip's slot snapshot is recreated lazily on browse,
# and whether it lands on free-for-all (the bug) or a real per-channel split.
#
# Usage:
#   chmod +x slot-snapshot-probe.sh
#   ./slot-snapshot-probe.sh
#
# Edit these if needed:
TRIP="586703a8-2e5b-409e-93cd-d3704a09f49d"
GLOBAL_AGENCY_ID=53
CHANNEL="ta"
CLIENT_API="http://localhost:3000"
: "${SERVICE_KEY:?Set SERVICE_KEY in your environment before running this probe}"

# Pull DATABASE_URL from the client-api .env (strip backticks/quotes)
DBURL=$(grep -E "^DATABASE_URL" /Users/geloes/ayahay-client-api/.env | sed -E "s/^DATABASE_URL=//; s/\`//g; s/^'//; s/'\$//; s/^\"//; s/\"\$//")

echo "================ BEFORE (current DB state) ================"
echo "--- configs for this trip ---"
psql "$DBURL" -c "SELECT id, cabin_id, vessel_allocation_id, cutoff_enabled, cutoff_applied_at FROM slot_allocation.slot_allocation_configs WHERE trip_id='$TRIP' ORDER BY cabin_id;"
echo "--- channel_allocations for this trip ---"
psql "$DBURL" -c "SELECT cfg.cabin_id, ca.channel_type, ca.agency_id, ca.allocation_type, ca.allocated_slots, ca.sold_slots, ca.held_slots FROM slot_allocation.channel_allocations ca JOIN slot_allocation.slot_allocation_configs cfg ON cfg.id=ca.config_id WHERE cfg.trip_id='$TRIP' ORDER BY cfg.cabin_id, ca.channel_type;"
echo "--- total configs in table (whole DB) ---"
psql "$DBURL" -c "SELECT count(*) AS total_configs FROM slot_allocation.slot_allocation_configs;"
echo "--- vessel_allocations template for this trip's ship/port (does a per-channel template even exist?) ---"
psql "$DBURL" -c "SELECT va.id, va.ship_id, va.port_id, va.cabin_id, va.cutoff_enabled FROM slot_allocation.vessel_allocations va JOIN client.trips t ON t.ship_id=va.ship_id JOIN client.routes r ON r.id=t.route_id AND r.src_port_id=va.port_id WHERE t.id='$TRIP' ORDER BY va.cabin_id;"

echo
echo "================ TRIGGER: force snapshot for this trip ================"
echo "POST $CLIENT_API/slot-allocation/snapshot/$TRIP (admin force) — adjust path if different"
curl -s -w "\n[HTTP %{http_code}]\n" -X POST "$CLIENT_API/slot-allocation/snapshot/$TRIP" \
  -H "content-type: application/json" -H "x-service-key: $SERVICE_KEY" | head -40

echo
echo "================ AFTER (post-snapshot DB state) ================"
echo "--- configs for this trip ---"
psql "$DBURL" -c "SELECT id, cabin_id, vessel_allocation_id FROM slot_allocation.slot_allocation_configs WHERE trip_id='$TRIP' ORDER BY cabin_id;"
echo "--- channel_allocations (free-for-all = single online row = max capacity) ---"
psql "$DBURL" -c "SELECT cfg.cabin_id, ca.channel_type, ca.agency_id, ca.allocation_type, ca.allocated_slots FROM slot_allocation.channel_allocations ca JOIN slot_allocation.slot_allocation_configs cfg ON cfg.id=ca.config_id WHERE cfg.trip_id='$TRIP' ORDER BY cfg.cabin_id, ca.channel_type;"
echo "--- ledger config_init events (free_for_all flag in metadata) ---"
psql "$DBURL" -c "SELECT config_id, event_type, actor_type, metadata->>'free_for_all' AS free_for_all, created_at FROM slot_allocation.slot_movements WHERE event_type='config_init' ORDER BY created_at DESC LIMIT 10;"
