export type LoadBalancingStrategy =
  | "round-robin"
  | "least-connections"
  | "weighted";

export interface ServerNodeState {
  id: string;
  label: string;
  weight: number;
  healthy: boolean;
  activeConnections: number;
  totalHandled: number;
  avgLatencyMs: number;
}

export interface RouteDecision {
  ok: boolean;
  status: 200 | 503;
  nodeId: string | null;
  estimatedLatencyMs: number;
}

export function createInitialNodes(): ServerNodeState[] {
  return [
    { id: "node-1", label: "API-01", weight: 3, healthy: true, activeConnections: 0, totalHandled: 0, avgLatencyMs: 24 },
    { id: "node-2", label: "API-02", weight: 2, healthy: true, activeConnections: 0, totalHandled: 0, avgLatencyMs: 28 },
    { id: "node-3", label: "API-03", weight: 2, healthy: true, activeConnections: 0, totalHandled: 0, avgLatencyMs: 26 },
    { id: "node-4", label: "API-04", weight: 1, healthy: true, activeConnections: 0, totalHandled: 0, avgLatencyMs: 32 },
  ];
}

export function selectTargetNode(
  nodes: ServerNodeState[],
  strategy: LoadBalancingStrategy,
  cursor: number
): { target: ServerNodeState | null; nextCursor: number } {
  const healthy = nodes.filter((n) => n.healthy);
  if (healthy.length === 0) {
    return { target: null, nextCursor: cursor };
  }

  if (strategy === "round-robin") {
    const idx = cursor % healthy.length;
    return { target: healthy[idx], nextCursor: cursor + 1 };
  }

  if (strategy === "least-connections") {
    const target = healthy.reduce((best, curr) =>
      curr.activeConnections < best.activeConnections ? curr : best
    );
    return { target, nextCursor: cursor + 1 };
  }

  // Weighted round-robin expansion
  const weightedPool: ServerNodeState[] = [];
  for (const node of healthy) {
    for (let w = 0; w < Math.max(1, node.weight); w++) {
      weightedPool.push(node);
    }
  }
  const idx = cursor % weightedPool.length;
  return { target: weightedPool[idx], nextCursor: cursor + 1 };
}

export function routeTrafficBatch(
  nodes: ServerNodeState[],
  strategy: LoadBalancingStrategy,
  cursor: number,
  useLoadBalancer: boolean
): {
  nodes: ServerNodeState[];
  decision: RouteDecision;
  nextCursor: number;
} {
  // Without load balancer, all traffic hammers node-1 (Single Point of Failure)
  if (!useLoadBalancer) {
    const primary = nodes[0];
    if (!primary || !primary.healthy) {
      return {
        nodes,
        decision: { ok: false, status: 503, nodeId: null, estimatedLatencyMs: 0 },
        nextCursor: cursor,
      };
    }

    const updated = nodes.map((n, idx) =>
      idx === 0
        ? {
            ...n,
            activeConnections: n.activeConnections + 1,
            totalHandled: n.totalHandled + 1,
            avgLatencyMs: Math.round(25 + n.activeConnections * 14),
          }
        : n
    );

    return {
      nodes: updated,
      decision: {
        ok: true,
        status: 200,
        nodeId: primary.id,
        estimatedLatencyMs: updated[0].avgLatencyMs,
      },
      nextCursor: cursor + 1,
    };
  }

  const { target, nextCursor } = selectTargetNode(nodes, strategy, cursor);
  if (!target) {
    return {
      nodes,
      decision: { ok: false, status: 503, nodeId: null, estimatedLatencyMs: 0 },
      nextCursor,
    };
  }

  const updated = nodes.map((n) =>
    n.id === target.id
      ? {
          ...n,
          activeConnections: n.activeConnections + 1,
          totalHandled: n.totalHandled + 1,
          avgLatencyMs: Math.round(22 + n.activeConnections * 7),
        }
      : n
  );

  const chosen = updated.find((n) => n.id === target.id)!;
  return {
    nodes: updated,
    decision: {
      ok: true,
      status: 200,
      nodeId: chosen.id,
      estimatedLatencyMs: chosen.avgLatencyMs,
    },
    nextCursor,
  };
}
