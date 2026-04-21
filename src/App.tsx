import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import { MusicPlayer, MusicSidebar, MusicFooter } from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  return (
    <MusicPlayer>
      <div className="w-full h-screen bg-arcade-bg text-white font-sans flex flex-col overflow-hidden select-none sm:border-4 sm:border-arcade-border">
        {/* Top Header / Stats */}
        <header className="h-16 border-b border-arcade-border flex items-center justify-between px-8 bg-arcade-surface">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-arcade-cyan to-arcade-fuchsia animate-pulse"></div>
            <span className="font-black text-xl tracking-tighter uppercase italic text-transparent bg-clip-text bg-gradient-to-r from-arcade-cyan to-arcade-fuchsia">
              NeonSynth Arcade
            </span>
          </div>
          
          <div className="flex gap-12">
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-widest text-gray-500">Current Score</span>
              <span className="text-2xl font-mono text-arcade-cyan font-bold leading-none cyan-neon-text">
                {score.toString().padStart(6, '0')}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-widest text-gray-500">High Score</span>
              <span className="text-2xl font-mono text-arcade-fuchsia font-bold leading-none fuchsia-neon-text">
                {highScore.toString().padStart(6, '0')}
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 text-gray-400">
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
            <span className="text-xs font-mono uppercase tracking-tighter">System: Active</span>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex overflow-hidden">
          {/* Music Sidebar */}
          <MusicSidebar />

          {/* Game Window */}
          <section className="flex-1 bg-arcade-black relative flex items-center justify-center p-8 overflow-hidden">
            {/* Grid Background */}
            <div className="absolute inset-0 opacity-20 game-grid"></div>
            
            <SnakeGame 
              onScoreChange={setScore} 
              onHighScoreChange={setHighScore} 
            />

            {/* Game Controls Legend */}
            <div className="absolute top-8 right-8 text-right hidden lg:block">
              <p className="text-[10px] uppercase text-gray-600 tracking-[0.3em] font-bold mb-4">Input Matrix</p>
              <div className="grid grid-cols-3 gap-1">
                <div className=""></div>
                <div className="w-8 h-8 border border-white/10 rounded flex items-center justify-center text-xs font-bold bg-white/5">W</div>
                <div className=""></div>
                <div className="w-8 h-8 border border-white/10 rounded flex items-center justify-center text-xs font-bold bg-white/5">A</div>
                <div className="w-8 h-8 border border-white/10 rounded flex items-center justify-center text-xs font-bold bg-white/5">S</div>
                <div className="w-8 h-8 border border-white/10 rounded flex items-center justify-center text-xs font-bold bg-white/5">D</div>
              </div>
              <p className="text-[8px] uppercase text-gray-700 mt-4 font-mono">Space to Ignite/Pause</p>
            </div>
          </section>
        </main>

        {/* Bottom Music Controls */}
        <MusicFooter />
      </div>
    </MusicPlayer>
  );
}
