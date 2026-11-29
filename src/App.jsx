import { useCallback, useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useSettings } from './hooks/useSettings.js';
import { useReducedMotion } from './hooks/useReducedMotion.js';
import { useOrientation } from './hooks/useOrientation.js';
import { useGraphicsTier } from './hooks/useGraphicsTier.js';
import { useUpdateOnHome } from './hooks/useUpdateOnHome.js';
import { ViewContext } from './hooks/useView.js';
import { unlockAudio } from './lib/audio.js';
import { cancelSpeech } from './lib/speech.js';
import { StageProvider } from './components/stage/StageProvider.jsx';
import { FxBridge } from './components/stage/FxBridge.jsx';
import { HomeScreen } from './components/home/HomeScreen.jsx';
import { SpellingScreen } from './components/spelling/SpellingScreen.jsx';
import { MemoryScreen } from './components/memory/MemoryScreen.jsx';
import { OddScreen } from './components/odd/OddScreen.jsx';
import { CountScreen } from './components/count/CountScreen.jsx';
import { MoreScreen } from './components/more/MoreScreen.jsx';
import { ParentDialog } from './components/parent/ParentDialog.jsx';

const SCREENS = { spell: SpellingScreen, memory: MemoryScreen, odd: OddScreen, count: CountScreen, more: MoreScreen };

export default function App() {
  const [settings] = useSettings();
  const reduced = useReducedMotion();
  const view = useOrientation();
  const { tier, reportSlow, reportBroken } = useGraphicsTier(settings, reduced);
  const [screen, setScreen] = useState(() => (window.history.state && SCREENS[window.history.state.screen] ? window.history.state.screen : 'home'));
  const [parentOpen, setParentOpen] = useState(false);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();

  // The Android back button returns to the home screen instead of leaving the app.
  useEffect(() => {
    const pop = (e) => setScreen(e.state && SCREENS[e.state.screen] ? e.state.screen : 'home');
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const go = useCallback((name) => { window.history.pushState({ screen: name }, ''); setScreen(name); }, []);
  const home = useCallback(() => { if (window.history.state && window.history.state.screen) window.history.back(); else setScreen('home'); }, []);

  useEffect(() => { cancelSpeech(); }, [screen]);
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const applyUpdate = useCallback(() => { updateServiceWorker(true); }, [updateServiceWorker]);
  useUpdateOnHome(needRefresh, screen === 'home' && !parentOpen, applyUpdate);

  const Game = SCREENS[screen];
  return (
    <ViewContext.Provider value={view}>
      <StageProvider tier={tier} screen={screen} onSlow={reportSlow} onBroken={reportBroken}>
        <FxBridge />
        {Game ? <Game onHome={home} /> : <HomeScreen onGo={go} onParent={() => setParentOpen(true)} />}
      </StageProvider>
      <ParentDialog open={parentOpen} onClose={() => setParentOpen(false)} needRefresh={needRefresh} onUpdate={applyUpdate} />
    </ViewContext.Provider>
  );
}
