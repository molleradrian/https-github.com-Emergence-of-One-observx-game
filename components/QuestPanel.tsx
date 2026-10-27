import React, { useState, useEffect } from 'react';
import { questManager, AetheriumQuestState } from '../services/questEngine';

interface QuestPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuestPanel: React.FC<QuestPanelProps> = ({ isOpen, onClose }) => {
  const [questState, setQuestState] = useState<AetheriumQuestState>(questManager.getState());
  const [isStomping, setIsStomping] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = questManager.subscribe(setQuestState);
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleFireStomp = async () => {
    setIsStomping(true);
    const ok = await questManager.triggerManualStompImpulse(106.8);
    setIsStomping(false);
    if (ok) {
      showToast('⚡ 106.8N Kinetic Pulse Transmitted to Arcade City & Sky Metropolis!');
    } else {
      showToast('⚠️ Kinetic Stomp buffered locally.');
    }
  };

  const handleCitadelSync = async () => {
    setIsSyncing(true);
    const ok = await questManager.triggerCitadelSync();
    setIsSyncing(false);
    if (ok) {
      showToast('🏆 Master Ascension Synchronized! +500 XP awarded to AETH-PRIME.');
    } else {
      showToast('⚠️ Guild Hub offline - buffered in local telemetry cache.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 select-none">
      <div className="bg-[#060c14] border border-cyan-500/50 rounded-2xl shadow-2xl max-w-2xl w-full p-6 text-slate-100 font-sans relative overflow-hidden flex flex-col gap-4">
        
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent opacity-60"></div>
        <div className="absolute top-0 right-0 p-4">
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl font-bold p-1 hover:bg-slate-800 rounded transition"
          >
            ✕
          </button>
        </div>

        {/* Header */}
        <div className="relative border-b border-cyan-500/30 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏆</span>
            <h2 className="text-lg font-bold font-orbitron tracking-wider text-cyan-300">
              AETHERIUM QUEST // OBSERVX MASTER BUILD
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Project Genie 3 Latent World Model Alignment & Tri-Node Mesh Synthesis
          </p>
          <div className="flex items-center gap-4 mt-2 text-xs font-mono">
            <span>Coherence: <strong className="text-amber-400">{questState.coherenceIndex}%</strong></span>
            <span>Stages: <strong className="text-cyan-400">{questState.completedStages} / {questState.stages.length}</strong></span>
            <span>Pilot XP: <strong className="text-emerald-400">+{questState.totalXpEarned} XP</strong></span>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-cyan-950/90 border border-cyan-400 text-cyan-200 text-xs px-3 py-2 rounded-lg font-mono animate-pulse">
            {toastMessage}
          </div>
        )}

        {/* Stage List */}
        <div className="flex flex-col gap-2.5 max-h-[340px] overflow-y-auto pr-1">
          {questState.stages.map((stage) => {
            const progress = Math.min(100, Math.round((stage.currentValue / stage.targetValue) * 100));
            return (
              <div 
                key={stage.id}
                className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                  stage.completed 
                    ? 'bg-cyan-950/40 border-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.15)]' 
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0 ${
                    stage.completed ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {stage.completed ? '✓' : stage.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-xs font-bold font-orbitron truncate ${
                        stage.completed ? 'text-cyan-200' : 'text-slate-200'
                      }`}>
                        {stage.title}
                      </h4>
                      <span className="text-[10px] font-mono text-emerald-400 flex-shrink-0">
                        +{stage.xpReward} XP
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {stage.description}
                    </p>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          stage.completed 
                            ? 'bg-gradient-to-r from-cyan-400 to-emerald-400' 
                            : 'bg-cyan-600'
                        }`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Master Ascension Banner */}
        {questState.isMasterAchieved && (
          <div className="p-3 bg-gradient-to-r from-amber-950/60 via-cyan-950/60 to-purple-950/60 border border-amber-400/60 rounded-xl text-center">
            <span className="text-amber-300 font-bold font-orbitron text-xs tracking-wider">
              👑 OBSERVX MASTER ASCENSION UNLOCKED
            </span>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Latent world coordinates harmonized across all 12 Guild titles.
            </p>
          </div>
        )}

        {/* Action Controls */}
        <div className="border-t border-cyan-500/20 pt-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={handleFireStomp}
              disabled={isStomping}
              className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold font-mono rounded-lg transition disabled:opacity-50"
            >
              {isStomping ? 'TRANSMITTING...' : '⚡ FIRE STOMP (106.8N)'}
            </button>
            <button
              onClick={handleCitadelSync}
              disabled={isSyncing}
              className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-bold font-mono rounded-lg transition disabled:opacity-50"
            >
              {isSyncing ? 'ASCENDING...' : '🏆 CITADEL ASCENSION'}
            </button>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-lg transition"
          >
            RESUME FLIGHT [ESC]
          </button>
        </div>

      </div>
    </div>
  );
};
