import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import CelebrationCanvas from './components/CelebrationCanvas';
import ProposalScreen from './components/ProposalScreen';
import SuccessScreen from './components/SuccessScreen';
import ValentineBackdrop from './components/ValentineBackdrop';
import { musicBox } from './utils/romanticMusic';

export default function App() {
  const [accepted, setAccepted] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstIntensity, setBurstIntensity] = useState<'big' | 'mini'>('big');
  const [musicOn, setMusicOn] = useState(false);

  useEffect(() => {
    return () => {
      musicBox.dispose();
    };
  }, []);

  const handleAccept = () => {
    setAccepted(true);
    setBurstIntensity('big');
    setBurstKey((prev) => prev + 1);

    // Start romantic music box melody directly inside the YES click gesture
    const started = musicBox.start();
    if (started) {
      setMusicOn(true);
    }
  };

  const handleOpenSurprise = () => {
    setBurstIntensity('mini');
    setBurstKey((prev) => prev + 1);
  };

  const handleReplay = () => {
    setAccepted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMusic = () => {
    if (!musicOn) {
      if (!musicBox.isPlaying()) {
        musicBox.start();
      } else {
        musicBox.setMuted(false);
      }
      setMusicOn(true);
    } else {
      musicBox.setMuted(true);
      setMusicOn(false);
    }
  };

  return (
    <main className="valentine-canvas relative min-h-[100dvh] w-full overflow-x-clip">
      {/* Dreamy floating hearts and soft sparkles */}
      <ValentineBackdrop celebrating={accepted} />

      {/* Confetti & heart burst canvas overlay */}
      <CelebrationCanvas burstKey={burstKey} intensity={burstIntensity} />

      {/* Floating Mute / Unmute Music Button */}
      <button
        type="button"
        onClick={handleToggleMusic}
        aria-label={musicOn ? 'Mute romantic music' : 'Play romantic music'}
        aria-pressed={musicOn}
        className="fixed top-4 right-4 z-40 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-pink-200/70 bg-white/85 px-3.5 text-xs font-bold text-[#6e3a64] shadow-[0_10px_24px_-12px_rgba(206,78,138,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
      >
        {musicOn ? (
          <>
            <Volume2 className="h-4 w-4 text-[#ec4899]" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Music on</span>
          </>
        ) : (
          <>
            <VolumeX className="h-4 w-4 text-[#8c5a82]" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Music off</span>
          </>
        )}
      </button>

      {/* Main View Switch */}
      <AnimatePresence mode="wait">
        {!accepted ? (
          <ProposalScreen key="proposal" onAccept={handleAccept} />
        ) : (
          <SuccessScreen
            key="success"
            onOpenSurprise={handleOpenSurprise}
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
