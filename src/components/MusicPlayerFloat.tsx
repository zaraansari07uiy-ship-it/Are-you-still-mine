import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';

interface MusicPlayerFloatProps {
  audioUrl: string;
  title: string;
}

// Gentle romantic pentatonic lullaby notes (Web Audio music-box fallback when no external MP3 URL is set)
const LULLABY_NOTES = [
  523.25, 659.25, 783.99, 987.77, 783.99, 659.25,
  587.33, 739.99, 880.0, 1174.66, 880.0, 739.99,
  493.88, 659.25, 783.99, 987.77, 783.99, 659.25,
  440.0, 523.25, 659.25, 783.99, 659.25, 523.25,
];

export default function MusicPlayerFloat({ audioUrl, title }: MusicPlayerFloatProps) {
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.45);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const noteIdxRef = useRef(0);

  const hasExternalUrl = Boolean(audioUrl && audioUrl.trim().startsWith('http'));

  const stopSynth = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
      gainRef.current = null;
    }
  };

  const startSynth = () => {
    stopSynth();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : volume * 0.14;
    masterGain.connect(ctx.destination);
    ctxRef.current = ctx;
    gainRef.current = masterGain;

    const playNote = () => {
      if (!ctxRef.current || !gainRef.current) return;
      const freq = LULLABY_NOTES[noteIdxRef.current % LULLABY_NOTES.length];
      noteIdxRef.current += 1;
      const osc = ctxRef.current.createOscillator();
      const env = ctxRef.current.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const now = ctxRef.current.currentTime;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.6, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(env);
      env.connect(gainRef.current);
      osc.start(now);
      osc.stop(now + 1.9);
    };

    playNote();
    timerRef.current = window.setInterval(playNote, 920);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(
        muted ? 0 : volume * 0.14,
        ctxRef.current.currentTime,
        0.08
      );
    }
  }, [muted, volume]);

  useEffect(() => {
    return () => {
      stopSynth();
      audioRef.current?.pause();
    };
  }, []);

  const togglePlay = async () => {
    if (playing) {
      if (hasExternalUrl) {
        audioRef.current?.pause();
      } else {
        stopSynth();
      }
      setPlaying(false);
      return;
    }

    if (hasExternalUrl && audioRef.current) {
      try {
        await audioRef.current.play();
        setPlaying(true);
      } catch {
        startSynth();
        setPlaying(true);
      }
    } else {
      startSynth();
      setPlaying(true);
    }
  };

  return (
    <div className="fixed right-4 bottom-20 z-40 flex flex-col items-end gap-2 md:right-6 md:bottom-6">
      {hasExternalUrl && (
        <audio ref={audioRef} src={audioUrl} loop preload="none" />
      )}

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="galaxy-glass w-64 rounded-2xl p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-pink-200/90">
                  Background Music
                </p>
                <p className="truncate text-sm font-semibold text-white">
                  {title || 'Moonlight Lullaby'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close music controls"
                onClick={() => setExpanded(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-purple-200 hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={playing ? 'Pause music' : 'Play music'}
                className="moon-glow-btn flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
              </button>

              <button
                type="button"
                aria-label={muted ? 'Unmute' : 'Mute'}
                onClick={() => setMuted((m) => !m)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-purple-200/20 text-purple-100 hover:bg-white/10"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                aria-label="Volume"
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (v > 0 && muted) setMuted(false);
                }}
                className="h-1.5 flex-1 cursor-pointer accent-pink-300"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-label="Toggle music player"
        className="galaxy-glass flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-white shadow-xl transition-transform hover:scale-105"
      >
        <Music
          className={`h-5 w-5 text-pink-200 ${playing ? 'animate-spin' : ''}`}
          style={playing ? { animationDuration: '5s' } : undefined}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
