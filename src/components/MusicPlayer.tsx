import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music2, Volume2 } from 'lucide-react';
import { TRACKS, Track } from '../constants';
import { motion, AnimatePresence } from 'motion/react';

interface MusicContextType {
  currentTrack: Track;
  isPlaying: boolean;
  progress: number;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  handleProgressChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  currentTrackIndex: number;
  setCurrentTrackIndex: (index: number) => void;
}

const MusicContext = createContext<MusicContextType | null>(null);

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error("useMusic must be used within MusicPlayerProvider");
  return context;
}

export function MusicPlayer({ children }: { children: React.ReactNode }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Audio play failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };
  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = (parseFloat(e.target.value) / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(parseFloat(e.target.value));
    }
  };

  return (
    <MusicContext.Provider value={{
      currentTrack, isPlaying, progress, togglePlay, nextTrack, prevTrack, handleProgressChange, audioRef, currentTrackIndex, setCurrentTrackIndex
    }}>
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />
      {children}
    </MusicContext.Provider>
  );
}

export function MusicSidebar() {
  const { currentTrackIndex, setCurrentTrackIndex } = useMusic();

  return (
    <aside className="w-72 bg-arcade-surface border-r border-arcade-border p-6 flex flex-col gap-6">
      <div>
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-4 font-bold">Up Next</h3>
        <div className="space-y-2">
          {TRACKS.map((track, index) => (
            <div 
              key={track.id}
              onClick={() => setCurrentTrackIndex(index)}
              className={`p-3 rounded-lg transition-colors flex items-center gap-3 cursor-pointer ${
                index === currentTrackIndex 
                ? 'bg-white/5 border border-arcade-cyan/30' 
                : 'hover:bg-white/5'
              }`}
            >
              <div className={`w-10 h-10 flex items-center justify-center rounded font-bold text-xs ${
                index === currentTrackIndex ? 'bg-cyan-950 text-arcade-cyan' : 'bg-gray-900 text-gray-600'
              }`}>
                {(index + 1).toString().padStart(2, '0')}
              </div>
              <div>
                <p className={`text-sm font-semibold ${index === currentTrackIndex ? 'text-white' : 'text-gray-300'}`}>
                  {track.title}
                </p>
                <p className={`text-[10px] uppercase tracking-wider font-mono ${index === currentTrackIndex ? 'text-arcade-cyan' : 'text-gray-500'}`}>
                  AI // {track.artist}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto p-4 rounded-xl bg-gradient-to-b from-cyan-900/20 to-transparent border border-white/5">
        <p className="text-[10px] uppercase text-gray-500 mb-1">Level Boost</p>
        <p className="text-xs leading-relaxed text-gray-300">
          Capture the <span className="text-arcade-fuchsia font-bold">Fuchsia Orbs</span> to increase your multiplier and bass boost.
        </p>
      </div>
    </aside>
  );
}

export function MusicFooter() {
  const { currentTrack, isPlaying, progress, togglePlay, nextTrack, prevTrack, handleProgressChange, audioRef } = useMusic();

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <footer className="h-24 bg-arcade-surface border-t border-arcade-border flex items-center px-8 gap-8">
      <div className="w-1/4 flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-900 rounded-lg overflow-hidden border border-[#333]">
          <motion.img 
            key={currentTrack.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            src={currentTrack.cover} 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-bold truncate text-white">{currentTrack.title}</p>
          <p className="text-xs text-arcade-cyan font-mono">{currentTrack.artist} // {formatTime(audioRef.current?.duration || 0)}</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center gap-2">
        <div className="flex items-center gap-8">
          <button onClick={prevTrack} className="text-gray-500 hover:text-white transition-colors">
            <SkipBack size={24} />
          </button>
          <button 
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
          </button>
          <button onClick={nextTrack} className="text-gray-500 hover:text-white transition-colors">
            <SkipForward size={24} />
          </button>
        </div>
        <div className="w-full max-w-md flex items-center gap-3">
          <span className="text-[10px] font-mono text-gray-500">{formatTime(audioRef.current?.currentTime || 0)}</span>
          <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden relative">
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={handleProgressChange}
              className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
            />
            <div 
              className="absolute left-0 top-0 h-full bg-arcade-cyan shadow-[0_0_10px_#06b6d4]" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-gray-500">{formatTime(audioRef.current?.duration || 0)}</span>
        </div>
      </div>

      <div className="w-1/4 flex justify-end items-center gap-4">
        <Volume2 size={18} className="text-gray-500" />
        <div className="w-24 h-1 bg-gray-800 rounded-full relative">
          <div className="absolute left-0 top-0 h-full bg-gray-400 w-2/3" />
        </div>
      </div>
    </footer>
  );
}
