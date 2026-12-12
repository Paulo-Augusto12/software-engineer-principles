export type DeployStrategy = "recreate" | "blue-green" | "canary";

export type PipelineStageId = "lint" | "test" | "build" | "deploy" | "verify";

export type StageStatus = "idle" | "running" | "passed" | "failed" | "rolled-back";

export interface PipelineStageState {
  id: PipelineStageId;
  label: string;
  status: StageStatus;
  durationSec: number;
}

export interface DeploymentSimulationResult {
  strategy: DeployStrategy;
  stages: PipelineStageState[];
  downtimeSec: number;
  mttrSec: number;
  canaryTrafficPercent: number;
  activeVersion: "v1.4.2" | "v1.5.0";
  errorRatePercent: number;
  rolledBack: boolean;
}

export function simulatePipelineRun(opts: {
  strategy: DeployStrategy;
  injectTestFailure: boolean;
  injectProdBug: boolean;
}): DeploymentSimulationResult {
  const baseStages: PipelineStageState[] = [
    { id: "lint", label: "Lint & Types", status: "passed", durationSec: 8 },
    { id: "test", label: "Vitest Suite", status: "passed", durationSec: 12 },
    { id: "build", label: "Next.js Build", status: "passed", durationSec: 28 },
    { id: "deploy", label: "Rollout", status: "passed", durationSec: 15 },
    { id: "verify", label: "Health Probes", status: "passed", durationSec: 10 },
  ];

  if (opts.injectTestFailure) {
    baseStages[1].status = "failed";
    baseStages[2].status = "idle";
    baseStages[3].status = "idle";
    baseStages[4].status = "idle";
    return {
      strategy: opts.strategy,
      stages: baseStages,
      downtimeSec: 0,
      mttrSec: 0,
      canaryTrafficPercent: 0,
      activeVersion: "v1.4.2",
      errorRatePercent: 0.02,
      rolledBack: false,
    };
  }

  if (opts.injectProdBug) {
    baseStages[4].status = "failed";
    if (opts.strategy === "recreate") {
      return {
        strategy: opts.strategy,
        stages: baseStages,
        downtimeSec: 48,
        mttrSec: 185,
        canaryTrafficPercent: 100,
        activeVersion: "v1.5.0",
        errorRatePercent: 18.4,
        rolledBack: false,
      };
    }

    // Blue-Green & Canary detect anomaly and auto-rollback in seconds
    baseStages[4].status = "rolled-back";
    return {
      strategy: opts.strategy,
      stages: baseStages,
      downtimeSec: 0,
      mttrSec: opts.strategy === "canary" ? 4 : 6,
      canaryTrafficPercent: opts.strategy === "canary" ? 10 : 0,
      activeVersion: "v1.4.2",
      errorRatePercent: opts.strategy === "canary" ? 1.2 : 0.05,
      rolledBack: true,
    };
  }

  return {
    strategy: opts.strategy,
    stages: baseStages,
    downtimeSec: opts.strategy === "recreate" ? 32 : 0,
    mttrSec: 0,
    canaryTrafficPercent: opts.strategy === "canary" ? 100 : 0,
    activeVersion: "v1.5.0",
    errorRatePercent: 0.02,
    rolledBack: false,
  };
}
