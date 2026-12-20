import { EventEmitter } from "node:events";

export type CampusSyncEventType =
  | "ORDER_CREATED"
  | "CONSOLIDATED"
  | "BATCH_UPDATED"
  | "ETA_DELAYED"
  | "READINESS_UPDATED"
  | "QR_VERIFIED"
  | "DEMO_RESET";

export interface CampusSyncEvent {
  type: CampusSyncEventType;
  timestamp: string;
  payload?: Record<string, unknown>;
}

const globalForBus = globalThis as unknown as {
  __campusDropBus?: EventEmitter;
};

const bus = globalForBus.__campusDropBus ?? new EventEmitter();
bus.setMaxListeners(100);
if (!globalForBus.__campusDropBus) {
  globalForBus.__campusDropBus = bus;
}

export function emitCampusEvent(
  type: CampusSyncEventType,
  payload?: Record<string, unknown>
) {
  const event: CampusSyncEvent = {
    type,
    timestamp: new Date().toISOString(),
    payload,
  };
  bus.emit("campus-event", event);
}

export function subscribeCampusEvents(
  listener: (event: CampusSyncEvent) => void
) {
  bus.on("campus-event", listener);
  return () => {
    bus.off("campus-event", listener);
  };
}
