/**
 * Re-Ality Game Engine -> Sky Metropolis Telemetry Bridge
 * Streams real-time physics pulses (60Hz flight dynamics, BLE 200Hz pedal sampling, rugby prolate ellipsoid kicks)
 * directly into the Metropolis TriNode engine (http://localhost:3007/api/telemetry/pulse).
 */

export interface TelemetryPulsePayload {
  type: 'pedal_stomp' | 'kick_trajectory' | 'friction_tuner' | 'observer_mint';
  magnitude: number;
  telemetryData: string;
  source?: string;
}

const METROPOLIS_TELEMETRY_URL = 'http://localhost:3007/api/telemetry/pulse';

export async function emitRealityPulseToMetropolis(payload: TelemetryPulsePayload): Promise<boolean> {
  try {
    const res = await fetch(METROPOLIS_TELEMETRY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        source: payload.source || 'ObservX / Re-Ality Engine'
      })
    });
    return res.ok;
  } catch (err) {
    // Graceful offline fallback
    console.debug('[Re-Ality Telemetry Bridge] Metropolis node offline or unreachable:', err);
    return false;
  }
}

export function emitSimulatedRugbyKick(magnitude = 88.5, flightTimeSec = 3.2): Promise<boolean> {
  return emitRealityPulseToMetropolis({
    type: 'kick_trajectory',
    magnitude,
    telemetryData: `PROLATE_ELLIPSOID_FORCE: ${magnitude.toFixed(1)}N | FLIGHT_DURATION: ${flightTimeSec.toFixed(2)}s | GYROSCOPIC_SPIN: ${(magnitude * 14.2).toFixed(0)}RPM`
  });
}

export function emitBlePedalStomp(stompWatts = 120.0): Promise<boolean> {
  return emitRealityPulseToMetropolis({
    type: 'pedal_stomp',
    magnitude: Math.min(100, stompWatts / 1.5),
    telemetryData: `BLE_200Hz_STOMP_RAW: ${stompWatts.toFixed(1)}W | CADENCE: 92RPM | VELOCITY_DELTA: +4.8m/s`
  });
}
