import {useCallback, useEffect, useState} from 'react';
import {radioAudioEngine} from './audio/RadioAudioEngine';
import {FirefliesCanvas} from './components/FirefliesCanvas';
import {HeaderBar} from './components/HeaderBar';
import {HomePage} from './components/HomePage';
import {NotFoundExperience} from './components/NotFoundExperience';
import {StationBackground} from './components/StationBackground';
import {TRANSLATIONS} from './i18n/translations';
import type {Language, RegularChannelIndex, RouteMode} from './types';
import {detectRouteMode} from './utils/routeDetection';
import {loadSavedLanguage, saveLanguage} from './utils/storage';

export default function App() {
  const [routeMode, setRouteMode] = useState<RouteMode>(() => detectRouteMode());
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const [language, setLanguage] = useState<Language>(() => loadSavedLanguage());
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [isChaotic, setIsChaotic] = useState<boolean>(false);

  const copy = TRANSLATIONS[language];

  // Keep <html lang> and <title> synchronized with language and route mode
  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      routeMode === 'not-found'
        ? `404 · ${copy.meta.siteTitle}`
        : copy.meta.siteTitle;
  }, [language, routeMode, copy.meta.siteTitle]);

  // Keep browser history navigation in sync if user hits Back/Forward
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setRouteMode(detectRouteMode());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Configure radio audio mode based on route and clean up AudioContext on unmount
  useEffect(() => {
    if (routeMode === 'not-found') {
      radioAudioEngine.enableRadio(0);
    }
    return () => {
      radioAudioEngine.dispose();
    };
  }, [routeMode]);

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLanguage(nextLang);
    saveLanguage(nextLang);
  }, []);

  const handleUnlockAudio = useCallback(async () => {
    const unlocked = await radioAudioEngine.unlock();
    setAudioUnlocked(unlocked);
    return unlocked;
  }, []);

  const handleToggleMute = useCallback(async () => {
    if (!audioUnlocked) {
      const unlocked = await radioAudioEngine.unlock();
      setAudioUnlocked(unlocked);
      if (unlocked) {
        radioAudioEngine.setMuted(false);
        setIsMuted(false);
      }
      return;
    }
    const nextMuted = radioAudioEngine.toggleMute();
    setIsMuted(nextMuted);
  }, [audioUnlocked]);

  const handleSelectChannel = useCallback((channel: RegularChannelIndex) => {
    radioAudioEngine.switchChannel(channel);
  }, []);

  const handleStartChaoticAudio = useCallback(() => {
    radioAudioEngine.startChaoticTransmission();
  }, []);

  const handleStopChaoticAudio = useCallback(() => {
    radioAudioEngine.stopChaoticAndRestore();
  }, []);

  const handlePlayDiscovery = useCallback(() => {
    radioAudioEngine.playDiscoverySound();
  }, []);

  const handlePlayFinalTransmission = useCallback(() => {
    radioAudioEngine.playFinalTransmissionSound();
  }, []);

  const handlePlayJump = useCallback(() => {
    radioAudioEngine.playJumpSound();
  }, []);

  const handlePlayCollision = useCallback(() => {
    radioAudioEngine.playCollisionSound();
  }, []);

  return (
    <div className="relative min-h-[100svh] w-full bg-[#05070d] text-[#e6e9f0] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#991b1b] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {copy.meta.skipToContent}
      </a>

      <StationBackground mode={routeMode} isChaotic={isChaotic} />
      <FirefliesCanvas intense={isChaotic} />

      <HeaderBar
        language={language}
        onLanguageChange={handleLanguageChange}
        isMuted={isMuted}
        audioUnlocked={audioUnlocked}
        onToggleMute={handleToggleMute}
        copy={copy.header}
      />

      {routeMode === 'home' ? (
        <HomePage
          copy={copy.home}
          footerNote={copy.footer.note}
          onUnlockAudio={handleUnlockAudio}
        />
      ) : (
        <NotFoundExperience
          pathname={pathname}
          copy={copy}
          isMuted={isMuted}
          audioUnlocked={audioUnlocked}
          isChaotic={isChaotic}
          onChaoticChange={setIsChaotic}
          onToggleMute={handleToggleMute}
          onUnlockAudio={handleUnlockAudio}
          onSelectChannel={handleSelectChannel}
          onStartChaoticAudio={handleStartChaoticAudio}
          onStopChaoticAudio={handleStopChaoticAudio}
          onPlayDiscovery={handlePlayDiscovery}
          onPlayFinalTransmission={handlePlayFinalTransmission}
          onPlayJump={handlePlayJump}
          onPlayCollision={handlePlayCollision}
        />
      )}
    </div>
  );
}
