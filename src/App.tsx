/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Terminal, Activity, Zap, Cpu } from 'lucide-react';

export default function App() {
  const [currentScore, setCurrentScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-neon-cyan font-mono relative overflow-hidden">
      {/* CRT Overlay */}
      <div className="fixed inset-0 crt-scanline pointer-events-none" />
      
      {/* Background Static Grain (Simplified) */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/60-lines.png')]" />

      {/* Cryptic Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-neon-cyan/20">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 flex items-center justify-center border border-neon-cyan/50 animate-pulse">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter glitch-text leading-none">
              SUB_SYSTEM_<span className="text-neon-magenta">SNAKE</span>
            </h1>
            <div className="flex items-center gap-2 text-[8px] tracking-[0.4em] opacity-60">
              <span className="animate-pulse">●</span> LIVE_FEED: 127.0.0.1 // ENCRYPTED
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-[10px] tracking-widest uppercase italic">
          <span className="flex items-center gap-2 text-neon-magenta">
            <Zap className="w-3 h-3 fill-current" /> OVERLOAD_STATUS: NOMINAL
          </span>
          <span className="opacity-40">CPU_TEMP: 44°C</span>
        </div>
      </header>

      {/* Main UI Grid */}
      <main className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 pb-40">
        
        {/* Left Column: Diagnostics */}
        <div className="lg:col-span-3 space-y-6 hidden lg:block">
          <SidebarBox title="SYS_LOG">
            <div className="space-y-2 text-[10px] leading-tight opacity-70">
              <p>{'>'} INITIALIZING KERNEL...</p>
              <p>{'>'} LOADING AUDIO_DRIVERS...</p>
              <p>{'>'} SYNCING GRID_STATE...</p>
              <p className="text-neon-magenta">{'>'} WARNING: HEURISTIC_MISMATCH</p>
              <p>{'>'} SCORE_PKT: {currentScore.toString().padStart(4, '0')}</p>
            </div>
          </SidebarBox>

          <SidebarBox title="SIGNAL_STRENGTH">
            <div className="flex items-end gap-1 h-12">
              {[40, 70, 20, 90, 50, 80, 10, 60].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.1, repeatType: 'reverse' }}
                  className="flex-1 bg-neon-cyan/30 border-t border-neon-cyan"
                />
              ))}
            </div>
          </SidebarBox>
        </div>

        {/* Center Canvas: The Game */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative mb-4">
             <div className="absolute -inset-1 bg-neon-magenta/20 blur-xl opacity-50" />
             <div className="relative border-4 border-neon-cyan glitch-border p-1 bg-black">
                <SnakeGame onScoreChange={setCurrentScore} />
             </div>
          </div>
          
          <div className="w-full flex justify-between px-2 text-[9px] font-bold tracking-widest uppercase opacity-40">
            <span>X_COORD: 0.229</span>
            <span>Y_COORD: 0.991</span>
            <span>GRID_DIM: 20x20</span>
          </div>
        </div>

        {/* Right Column: Identity / Stats */}
        <div className="lg:col-span-3 space-y-6 hidden lg:block">
          <SidebarBox title="BIO_METRIC">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 border border-neon-magenta p-1">
                <div className="w-full h-full bg-neon-magenta/20 flex items-center justify-center">
                   <Activity className="w-6 h-6 text-neon-magenta animate-ping" />
                </div>
              </div>
              <div className="text-[10px]">
                <p className="text-neon-magenta font-black">SUBJECT: ANOMALY</p>
                <p className="opacity-60">HEART_RATE: 120_BPM</p>
                <p className="opacity-60">STRESS_LEVEL: HIGH</p>
              </div>
            </div>
          </SidebarBox>

          <SidebarBox title="TERMINAL">
            <div className="bg-black/50 p-2 font-pixel text-lg text-neon-cyan/80">
              <Terminal className="inline w-4 h-4 mr-2" />
              SNAKE_OS {'>'} <span className="animate-pulse">_</span>
            </div>
          </SidebarBox>
        </div>
      </main>

      {/* Floating Audio Interface */}
      <footer className="fixed bottom-6 inset-x-0 z-50 px-6 flex justify-center pointer-events-none">
        <div className="w-full max-w-3xl pointer-events-auto">
          <div className="absolute -inset-2 bg-neon-cyan/10 blur-2xl rounded-full" />
          <div className="relative border-2 border-neon-cyan/30 bg-black/80 backdrop-blur-md rounded-lg p-2">
            <MusicPlayer />
          </div>
        </div>
      </footer>
    </div>
  );
}

function SidebarBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-neon-cyan/20 bg-black/40 backdrop-blur-sm p-4 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-1">
         <div className="w-1 h-1 bg-neon-cyan opacity-40" />
      </div>
      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-4 text-neon-cyan/60 flex items-center gap-2">
        <span className="w-1 h-4 bg-neon-cyan" /> {title}
      </h3>
      {children}
    </div>
  );
}

