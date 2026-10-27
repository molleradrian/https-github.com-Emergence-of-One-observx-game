/**
 * ObservX // Shader Pilot -> Sky Metropolis & Arcade City Telemetry Bridge
 * Streams real-time physics pulses (60Hz flight dynamics, BLE 200Hz pedal sampling, fractal warp kicks)
 * directly into the Metropolis TriNode engine (http://localhost:3015/api/telemetry/pulse)
 * and Arcade City 40Hz Master Pulse (http://localhost:3014/api/fleet/arcade-city/stomp).
 */

import { questManager } from './questEngine';

export interface TelemetryPulsePayload {
  type: 'pedal_stomp' | 'kick_trajectory' | 'friction_tuner' | 'observer_mint';
  magnitude: number;
  telemetryData: string;
  source?: string;
}

const METROPOLIS_TELEMETRY_URL = 'http://localhost:3015/api/telemetry/pulse';
const ARCADE_CITY_STOMP_URL = 'http://localhost:3014/api/fleet/arcade-city/stomp';

export async function emitRealityPulseToMetropolis(payload: TelemetryPulsePayload): Promise<boolean> {
  let metroOk = false;
  try {
    const res = await fetch(METROPOLIS_TELEMETRY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        source: payload.source || 'ObservX / Re-Ality Engine'
      })
    });
    metroOk = res.ok;
  } catch (err) {
    console.debug('[ObservX Telemetry Bridge] Metropolis node unreachable:', err);
  }

  // Also dispatch to Arcade City stomp station if pedal stomp
  if (payload.type === 'pedal_stomp') {
    try {
      await fetch(ARCADE_CITY_STOMP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          magnitude: payload.magnitude,
          force: payload.magnitude,
          source: 'ObservX Shader Pilot'
        })
      });
      questManager.recordMetric('stomp_force', payload.magnitude);
    } catch {}
  }

  return metroOk;
}

export function emitSimulatedRugbyKick(magnitude = 98.5, flightTimeSec = 3.2): Promise<boolean> {
  questManager.recordMetric('stomp_force', magnitude);
  return emitRealityPulseToMetropolis({
    type: 'kick_trajectory',
    magnitude,
    telemetryData: `PROLATE_ELLIPSOID_FORCE: ${magnitude.toFixed(1)}N | FLIGHT_DURATION: ${flightTimeSec.toFixed(2)}s | GYROSCOPIC_SPIN: ${(magnitude * 14.2).toFixed(0)}RPM`
  });
}

export function emitBlePedalStomp(stompWatts = 120.0): Promise<boolean> {
  const magnitude = Math.min(100, stompWatts / 1.1);
  questManager.recordMetric('stomp_force', magnitude);
  return emitRealityPulseToMetropolis({
    type: 'pedal_stomp',
    magnitude,
    telemetryData: `BLE_200Hz_STOMP_RAW: ${stompWatts.toFixed(1)}W | CADENCE: 92RPM | VELOCITY_DELTA: +4.8m/s`
  });
}
