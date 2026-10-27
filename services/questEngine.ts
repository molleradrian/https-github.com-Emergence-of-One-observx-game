/**
 * Aetherium Quest Engine for ObservX // Shader Pilot
 * Tracks in-flight navigational, kinetic, and sensory objectives,
 * arbitrating pilot progression and dispatching cross-node telemetry to
 * Arcade City (3014), Sky Metropolis (3015), and the Multi-Game Guild (3023).
 */

export interface QuestStage {
  id: string;
  title: string;
  description: string;
  targetMetric: string;
  targetValue: number;
  currentValue: number;
  completed: boolean;
  xpReward: number;
  icon: string;
}

export interface AetheriumQuestState {
  questId: string;
  title: string;
  subtitle: string;
  coherenceIndex: number;
  completedStages: number;
  totalXpEarned: number;
  stages: QuestStage[];
  isMasterAchieved: boolean;
}

const DEFAULT_STAGES: QuestStage[] = [
  {
    id: 'stage-velocity',
    title: 'The Phonon Horizon',
    description: 'Sustain hyper-luminal fractal warp velocity exceeding 1.2 m/s.',
    targetMetric: 'velocity',
    targetValue: 1.2,
    currentValue: 0.0,
    completed: false,
    xpReward: 150,
    icon: '⚡'
  },
  {
    id: 'stage-kinetic-stomp',
    title: 'Kinetic Stomp Incursion',
    description: 'Dispatch a 60Hz kinetic prolate pulse > 95N to Arcade City.',
    targetMetric: 'stomp_force',
    targetValue: 95.0,
    currentValue: 0.0,
    completed: false,
    xpReward: 200,
    icon: '🦶'
  },
  {
    id: 'stage-latent-traversal',
    title: 'Genie 3 Latent Alignment',
    description: 'Traverse altitude > 2.5 units in the 9D fractal manifold.',
    targetMetric: 'altitude',
    targetValue: 2.5,
    currentValue: 0.0,
    completed: false,
    xpReward: 250,
    icon: '🌀'
  },
  {
    id: 'stage-sensorium',
    title: 'Sensorium Harmonic Lock',
    description: 'Modulate master audio filters to achieve 1.618 [PHI] resonance.',
    targetMetric: 'resonance_phi',
    targetValue: 1.618,
    currentValue: 0.0,
    completed: false,
    xpReward: 180,
    icon: '📡'
  },
  {
    id: 'stage-citadel-link',
    title: 'Citadel Master Ascension',
    description: 'Synchronize master flight telemetry with the Multi-Game Guild Hub.',
    targetMetric: 'guild_sync',
    targetValue: 1.0,
    currentValue: 0.0,
    completed: false,
    xpReward: 350,
    icon: '🏆'
  }
];

class QuestManager {
  private state: AetheriumQuestState;
  private listeners: Array<(state: AetheriumQuestState) => void> = [];

  constructor() {
    this.state = {
      questId: 'quest-observx-master-01',
      title: 'Aetherium Quest: Rite of the Shader Pilot',
      subtitle: 'Project Genie 3 Latent Traversal & Citadel Synchronization',
      coherenceIndex: 94.8,
      completedStages: 0,
      totalXpEarned: 0,
      stages: JSON.parse(JSON.stringify(DEFAULT_STAGES)),
      isMasterAchieved: false
    };

    // Hydrate from server state if available
    if (typeof window !== 'undefined') {
      this.syncFromServer();
    }
  }

  public async syncFromServer() {
    try {
      const res = await fetch('/api/quests');
      if (res.ok) {
        const remote = await res.json();
        if (remote && Array.isArray(remote.stages)) {
          this.state = {
            ...this.state,
            ...remote
          };
          this.notify();
        }
      }
    } catch {
      // Offline / local fallback
    }
  }

  public getState(): AetheriumQuestState {
    return { ...this.state };
  }

  public subscribe(fn: (state: AetheriumQuestState) => void): () => void {
    this.listeners.push(fn);
    fn(this.getState());
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  private notify() {
    for (const fn of this.listeners) {
      fn(this.getState());
    }
  }

  public recordMetric(metricId: string, value: number) {
    let stateChanged = false;

    for (const stage of this.state.stages) {
      if (stage.targetMetric === metricId) {
        if (value > stage.currentValue) {
          stage.currentValue = value;
          stateChanged = true;
        }
        if (!stage.completed && stage.currentValue >= stage.targetValue) {
          stage.completed = true;
          this.state.completedStages++;
          this.state.totalXpEarned += stage.xpReward;
          stateChanged = true;
          this.broadcastStageCompletion(stage);
        }
      }
    }

    if (this.state.completedStages === this.state.stages.length && !this.state.isMasterAchieved) {
      this.state.isMasterAchieved = true;
      this.state.coherenceIndex = 99.8;
      stateChanged = true;
    }

    if (stateChanged) {
      this.notify();
    }
  }

  private async broadcastStageCompletion(stage: QuestStage) {
    try {
      await fetch('/api/quests/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metric: stage.targetMetric,
          value: stage.currentValue
        })
      });
    } catch {}

    // Forward achievement to Guild Hub
    try {
      await fetch('http://localhost:3023/api/telemetry/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: 'observx',
          pilot: 'AETH-PRIME',
          eventType: `QUEST_STAGE_${stage.id.toUpperCase()}`,
          summary: `ObservX Quest Cleared: ${stage.title} (${stage.description})`,
          xpAwarded: stage.xpReward
        })
      });
    } catch (e) {
      // Non-blocking
    }
  }

  public async triggerManualStompImpulse(force = 104.5): Promise<boolean> {
    this.recordMetric('stomp_force', force);

    try {
      // 1. Dispatch to Arcade City Stomp station
      await fetch('http://localhost:3014/api/fleet/arcade-city/stomp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          magnitude: force,
          force: force,
          azimuth: 180.0,
          source: 'ObservX Shader Pilot Stomp Cannon'
        })
      });

      // 2. Dispatch to Sky Metropolis
      await fetch('http://localhost:3015/api/telemetry/pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'pedal_stomp',
          magnitude: force,
          telemetryData: `OBSERVX_KINETIC_CANNON: ${force.toFixed(1)}N | FRACTAL_WARP_COHERENCE: 99.2%`,
          source: 'ObservX'
        })
      });

      return true;
    } catch {
      return false;
    }
  }

  public async triggerCitadelSync(): Promise<boolean> {
    this.recordMetric('guild_sync', 1.0);
    this.recordMetric('resonance_phi', 1.618);

    try {
      const res = await fetch('http://localhost:3023/api/telemetry/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: 'observx',
          pilot: 'AETH-PRIME',
          eventType: 'OBSERVX_MASTER_ASCENSION',
          summary: 'ObservX Aetherium Quest: Full Master Build Ascension & 9D Latent Sync Cleared!',
          xpAwarded: 500
        })
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const questManager = new QuestManager();
