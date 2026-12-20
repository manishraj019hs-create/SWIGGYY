import assert from "node:assert/strict";

async function run() {
  // 1. All 15 Student, Rider, and Operations pages return HTTP 200
  const pages = [
    "/",
    "/discover",
    "/checkout",
    "/walksync",
    "/buddy",
    "/track",
    "/savings",
    "/rider",
    "/rider/manifest",
    "/rider/scan",
    "/rider/history",
    "/operations",
    "/operations/drops",
    "/operations/analytics",
    "/operations/restaurants",
  ];
  for (const p of pages) {
    const r = await fetch("http://localhost:3000" + p);
    assert.equal(r.status, 200, "Page failed: " + p);
  }

  // 2. Reset demo cleanly
  const resetRes = await fetch("http://localhost:3000/api/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "RESET" }),
  });
  assert.equal(resetRes.status, 200);

  let state = await (await fetch("http://localhost:3000/api/campus-state")).json();
  assert.ok(state.riders.length >= 3, "Expected seeded riders");
  assert.ok(state.batches.length >= 1, "Expected seeded consolidated batch");
  const activeBatch = state.batches.find((b) => b.status !== "COMPLETED");
  assert.ok(activeBatch, "Expected active batch");
  const order = activeBatch.orders[0].order;

  // 3. Student readiness transition
  const readyRes = await fetch(`http://localhost:3000/api/orders/${order.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ readinessStatus: "AT_GATE" }),
  });
  assert.equal(readyRes.status, 200);
  const readyData = await readyRes.json();
  assert.equal(readyData.order.readinessStatus, "AT_GATE");

  // 4. Invalid rider status transition must return 409 (cannot COMPLETE_BATCH while PENDING)
  const invalidRiderRes = await fetch(
    `http://localhost:3000/api/rider/batches/${activeBatch.id}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "COMPLETE_BATCH" }),
    }
  );
  assert.equal(invalidRiderRes.status, 409, "Invalid batch transition must return 409");

  // 5. Valid rider lifecycle + +5m delay synchronization
  for (const action of ["ACCEPT_BATCH", "CONFIRM_PICKUP", "START_DELIVERY"]) {
    const r = await fetch(`http://localhost:3000/api/rider/batches/${activeBatch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    assert.equal(r.status, 200, `Rider action ${action} failed`);
  }

  const delayRes = await fetch(
    `http://localhost:3000/api/rider/batches/${activeBatch.id}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REPORT_DELAY", delayMinutes: 5 }),
    }
  );
  assert.equal(delayRes.status, 200);

  // Verify DropSlot synced ETA delay
  state = await (await fetch("http://localhost:3000/api/campus-state")).json();
  const syncedSlot = state.dropSlots.find((s) => s.id === activeBatch.dropSlotId);
  assert.equal(syncedSlot.riderDelayMinutes, 5, "DropSlot must sync rider +5m delay");

  // 6. Rider QR verification: valid -> 200, duplicate -> 409, invalid -> 404
  const token = order.buddyPass?.token ?? order.orderCode;
  const v1 = await fetch("http://localhost:3000/api/rider/verify-collection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tokenOrCode: token,
      batchId: activeBatch.id,
      method: "SIMULATED_SCAN",
    }),
  });
  assert.equal(v1.status, 200, "Valid QR verification should succeed");

  const vDup = await fetch("http://localhost:3000/api/rider/verify-collection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tokenOrCode: token,
      batchId: activeBatch.id,
      method: "SIMULATED_SCAN",
    }),
  });
  assert.equal(vDup.status, 409, "Duplicate QR scan must be rejected with 409");

  const vBad = await fetch("http://localhost:3000/api/rider/verify-collection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tokenOrCode: "CD-INVALID-000",
      batchId: activeBatch.id,
      method: "MANUAL_CODE",
    }),
  });
  assert.equal(vBad.status, 404, "Invalid token must return 404");

  // 7. Arrive at gate & complete batch
  for (const action of ["ARRIVE_AT_CAMPUS", "COMPLETE_BATCH"]) {
    const r = await fetch(`http://localhost:3000/api/rider/batches/${activeBatch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    assert.equal(r.status, 200, `Rider action ${action} failed`);
  }

  // 8. Cannot revert a collected order (409)
  const revertOrder = await fetch(`http://localhost:3000/api/orders/${order.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "PLACED" }),
  });
  assert.equal(revertOrder.status, 409, "Cannot revert collected order");

  // 9. Restore clean demo seed
  await fetch("http://localhost:3000/api/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "RESET" }),
  });

  console.log("PHASE3_FULL_E2E_PASSED");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
