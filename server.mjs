import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3017;
const distDir = path.join(__dirname, 'dist');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const serverQuestState = {
  questId: 'quest-observx-master-01',
  title: 'Aetherium Quest: Rite of the Shader Pilot',
  subtitle: 'Project Genie 3 Latent Traversal & Citadel Synchronization',
  coherenceIndex: 96.4,
  completedStages: 0,
  totalXpEarned: 0,
  isMasterAchieved: false,
  stages: [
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
  ],
  constellationRouting: {
    arcadeCityPort: 3014,
    skyMetropolisPort: 3015,
    observxPort: 3017,
    guildHubPort: 3023
  }
};

async function recordServerMetric(metric, value) {
  const newlyCompleted = [];
  for (const stage of serverQuestState.stages) {
    if (stage.targetMetric === metric) {
      stage.currentValue = Math.max(stage.currentValue, Number(value) || 0);
      if (!stage.completed && stage.currentValue >= stage.targetValue) {
        stage.completed = true;
        serverQuestState.completedStages++;
        serverQuestState.totalXpEarned += stage.xpReward;
        newlyCompleted.push(stage);
      }
    }
  }

  if (serverQuestState.completedStages === serverQuestState.stages.length && !serverQuestState.isMasterAchieved) {
    serverQuestState.isMasterAchieved = true;
    serverQuestState.coherenceIndex = 99.8;
  }

  for (const stage of newlyCompleted) {
    fetch('http://127.0.0.1:3023/api/telemetry/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameId: 'observx',
        pilot: 'AETH-PRIME',
        eventType: `QUEST_STAGE_${stage.id.toUpperCase().replace(/-/g, '_')}`,
        summary: `ObservX Quest Stage Cleared: ${stage.title} (${stage.description})`,
        xpAwarded: stage.xpReward
      })
    }).catch(() => {});
  }

  return newlyCompleted;
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Content-Security-Policy', 'frame-ancestors *');
  res.setHeader('X-Frame-Options', 'ALLOWALL');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/health' || urlPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      status: 'ok',
      service: 'observx-shader-pilot',
      genieModel: 'Project Genie 3 Latent World Model',
      port: PORT,
      questEngine: 'Aetherium Quest Master Build',
      coherence: serverQuestState.coherenceIndex,
      completedStages: serverQuestState.completedStages,
      isMasterAchieved: serverQuestState.isMasterAchieved
    }));
  }

  if (urlPath === '/api/quests' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(serverQuestState));
  }

  if (urlPath === '/api/quests/progress' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const newlyCleared = await recordServerMetric(payload.metric, payload.value);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          status: 'ok',
          newlyCleared: newlyCleared.map(s => s.id),
          questState: serverQuestState
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  if (urlPath === '/api/telemetry' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        if (payload.metric && payload.value !== undefined) {
          await recordServerMetric(payload.metric, payload.value);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          status: 'ok',
          received: payload,
          timestamp: Date.now(),
          service: 'observx-shader-pilot'
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  if (urlPath === '/genie_latent_plot.png') {
    const plotPath = path.join(__dirname, 'genie_latent_plot.png');
    if (fs.existsSync(plotPath)) {
      res.writeHead(200, { 'Content-Type': 'image/png' });
      return fs.createReadStream(plotPath).pipe(res);
    }
  }

  let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ObservX Shader Pilot running on http://localhost:${PORT}`);
});
