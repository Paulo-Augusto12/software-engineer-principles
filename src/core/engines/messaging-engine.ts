export interface QueueMessage {
  id: string;
  jobType: "pdf-report" | "email-receipt" | "webhook-sync";
  attempts: number;
  poison: boolean;
  enqueuedAt: number;
}

export interface BrokerSnapshot {
  queue: QueueMessage[];
  dlq: QueueMessage[];
  processedCount: number;
  retriedCount: number;
  failedDirectCount: number;
}

export function createInitialBroker(): BrokerSnapshot {
  return {
    queue: [],
    dlq: [],
    processedCount: 0,
    retriedCount: 0,
    failedDirectCount: 0,
  };
}

export function enqueueBatch(
  state: BrokerSnapshot,
  count: number,
  poisonRatio: number
): BrokerSnapshot {
  const jobTypes: QueueMessage["jobType"][] = [
    "pdf-report",
    "email-receipt",
    "webhook-sync",
  ];
  const now = Date.now();
  const nextMessages: QueueMessage[] = [];

  for (let i = 0; i < count; i++) {
    const isPoison = poisonRatio > 0 && (i + state.processedCount) % Math.max(2, Math.round(1 / poisonRatio)) === 0;
    nextMessages.push({
      id: `msg_${now.toString(36)}_${i}_${Math.random().toString(36).slice(2, 5)}`,
      jobType: jobTypes[i % jobTypes.length],
      attempts: 0,
      poison: isPoison,
      enqueuedAt: now,
    });
  }

  return {
    ...state,
    queue: [...state.queue, ...nextMessages].slice(0, 120),
  };
}

export function tickWorkers(
  state: BrokerSnapshot,
  workerCount: number,
  maxRetries: number = 3
): BrokerSnapshot {
  if (state.queue.length === 0) return state;

  const remaining = [...state.queue];
  const dlq = [...state.dlq];
  let processedCount = state.processedCount;
  let retriedCount = state.retriedCount;

  const batchSize = Math.min(Math.max(1, workerCount), remaining.length);
  const pulled = remaining.splice(0, batchSize);

  for (const msg of pulled) {
    if (msg.poison) {
      const nextAttempts = msg.attempts + 1;
      if (nextAttempts >= maxRetries) {
        dlq.unshift({ ...msg, attempts: nextAttempts });
      } else {
        retriedCount++;
        remaining.push({ ...msg, attempts: nextAttempts });
      }
    } else {
      processedCount++;
    }
  }

  return {
    ...state,
    queue: remaining,
    dlq: dlq.slice(0, 40),
    processedCount,
    retriedCount,
  };
}
