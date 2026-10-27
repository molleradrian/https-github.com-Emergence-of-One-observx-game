import React, { useState, useEffect } from 'react';
import { useAppStoreComplete } from './hooks/useAppStore';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { ShaderCanvas } from './components/ShaderCanvas';
import { EditorPanel } from './components/EditorPanel';
import { ShipOverlay } from './components/ShipOverlay';
import { Hud } from './components/Hud';
import { ControlsPanel } from './components/ControlsPanel';
import { NewSessionModal } from './components/NewSessionModal';
import { DpadControls } from './components/DpadControls';
import { QuestPanel } from './components/QuestPanel';

const App = () => {
  const store = useAppStoreComplete();
  const [isQuestOpen, setIsQuestOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle quest overlay on 'q' or 'Q' if not typing in input/textarea/editor
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable) {
        return;
      }
      if (e.key === 'q' || e.key === 'Q') {
        setIsQuestOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <AppProvider value={store}>
      <div className="flex flex-col h-screen bg-black overflow-hidden font-sans select-none text-gray-200">
        <Header onOpenQuests={() => setIsQuestOpen(true)} />
        
        <main className="flex-1 relative flex overflow-hidden">
          <div className="flex-1 relative flex flex-col items-center justify-center bg-gray-950">
             <ShaderCanvas />
             <ShipOverlay />
             <Hud />
             <DpadControls />
          </div>
          
          <EditorPanel />
        </main>
        
        <ControlsPanel />
        <NewSessionModal />
        <QuestPanel isOpen={isQuestOpen} onClose={() => setIsQuestOpen(false)} />
      </div>
    </AppProvider>
  );
};

export default App;
