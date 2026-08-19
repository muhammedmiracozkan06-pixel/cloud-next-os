import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '../common/Icon';

export const MusicPlayerApp: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.6);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tracks = [
    { title: 'Cloud Horizon Chill', artist: 'Lo-Fi Web Beats', duration: '3:24', chords: [261.63, 329.63, 392.0, 523.25] },
    { title: 'Cyberpunk Midnight Drive', artist: 'SynthWave 2026', duration: '4:12', chords: [220.0, 261.63, 329.63, 440.0] },
    { title: 'Quantum Nebula Serenity', artist: 'Deep Ambient OS', duration: '5:01', chords: [174.61, 220.0, 261.63, 349.23] }
  ];

  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthIntervalRef = useRef<any>(null);

  const startSynth = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current && AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const chords = tracks[currentTrackIndex].chords;
      let step = 0;

      synthIntervalRef.current = setInterval(() => {
        if (!audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        const freq = chords[step % chords.length] * (step % 2 === 0 ? 1 : 1.25);
        step++;

        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.08 * volume, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);

        osc.start(now);
        osc.stop(now + 1.3);
      }, 500);
    } catch {}
  };

  const stopSynth = () => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
  };

  useEffect(() => {
    if (isPlaying) {
      startSynth();
    } else {
      stopSynth();
    }
    return () => stopSynth();
  }, [isPlaying, currentTrackIndex, volume]);

  // Audio Visualizer Canvas animation
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const bars = 24;
      const barWidth = canvas.width / bars - 2;

      for (let i = 0; i < bars; i++) {
        const height = isPlaying ? Math.sin(Date.now() * 0.005 + i * 0.4) * 35 + 45 : 6;
        const x = i * (barWidth + 2);
        const y = canvas.height - height;

        const grad = ctx.createLinearGradient(0, y, 0, canvas.height);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(1, '#a855f7');

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, height);
      }
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const currentTrack = tracks[currentTrackIndex];

  return (
    <div id="music-player-app" className="h-full flex flex-col bg-slate-950 text-slate-100 select-none p-4 text-xs">
      {/* Vinyl / Album Art Animation */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div
          className={`w-36 h-36 rounded-full bg-gradient-to-tr from-sky-600 via-indigo-700 to-purple-600 p-1.5 shadow-2xl shadow-sky-500/20 flex items-center justify-center transition-transform ${
            isPlaying ? 'animate-spin' : ''
          }`}
          style={{ animationDuration: '8s' }}
        >
          <div className="w-12 h-12 rounded-full bg-slate-950 border-4 border-slate-800 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-sky-400" />
          </div>
        </div>

        <div className="text-center mt-4">
          <h3 className="font-bold text-sm text-white">{currentTrack.title}</h3>
          <p className="text-slate-400 text-xs mt-0.5">{currentTrack.artist}</p>
        </div>

        {/* Visualizer */}
        <div className="w-full h-16 mt-3 px-6">
          <canvas ref={canvasRef} width={340} height={60} className="w-full h-full" />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="pt-3 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-slate-400 text-[11px] font-mono">
          <span>01:12</span>
          <div className="flex-1 mx-3 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-sky-400 w-1/3" />
          </div>
          <span>{currentTrack.duration}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Icon name="Volume2" size={14} className="text-slate-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-16 accent-sky-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-3">
            <button onClick={prevTrack} className="p-2 rounded-full hover:bg-slate-800 text-slate-300">
              <Icon name="SkipBack" size={18} />
            </button>
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/30 transition-transform active:scale-95"
            >
              <Icon name={isPlaying ? 'Pause' : 'Play'} size={18} />
            </button>
            <button onClick={nextTrack} className="p-2 rounded-full hover:bg-slate-800 text-slate-300">
              <Icon name="SkipForward" size={18} />
            </button>
          </div>

          <div className="w-16 text-right">
            <span className="text-[10px] text-sky-400 font-semibold px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20">
              SYNTH
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
