import { EventEmitter } from "node:events";

export type LiveEventPayload =
  | { type: "message"; data: Record<string, unknown> }
  | { type: "qa_answered"; data: { id: string; answer_text: string } }
  | { type: "status"; data: { status: "scheduled" | "live" | "ended" } }
  | {
      type: "signal";
      data: {
        fromId: string;
        fromName: string;
        fromRole: string;
        toId?: string;
        signalType: "join" | "leave" | "offer" | "answer" | "ice" | "hand-raise" | "screen-state";
        payload?: unknown;
      };
    };

const globalForBus = globalThis as unknown as {
  __ascendpathLiveBus?: EventEmitter;
};

export function getLiveBus(): EventEmitter {
  if (!globalForBus.__ascendpathLiveBus) {
    const bus = new EventEmitter();
    bus.setMaxListeners(200);
    globalForBus.__ascendpathLiveBus = bus;
  }
  return globalForBus.__ascendpathLiveBus;
}

export function emitLiveEvent(liveClassId: string, event: LiveEventPayload): void {
  getLiveBus().emit(`room:${liveClassId}`, event);
}
