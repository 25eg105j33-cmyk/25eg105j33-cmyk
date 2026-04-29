/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Zap, Radio, AudioLines } from 'lucide-react';
import { Track, DUMMY_TRACKS } from '../types';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => skip('forward');

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skip = (direction: 'forward' | 'backward') => {
    setCurrentTrackIndex(prev => {
      if (direction === 'forward') {
        return (prev + 1) % DUMMY_TRACKS.length;
      } else {
        return (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length;
      }
    });
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (currentTime / currentTrack.duration) * 100;

  return (
    <div className="w-full relative px-4 py-2 bg-black/40 backdrop-blur-md border border-neon-cyan/10">
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onPlay={() => setIsPlaying(true)} 
        onPause={() => setIsPlaying(false)}
      />
      
      <div className="flex flex-col md:flex-row items-center gap-4 relative z-10">
        {/* Track Title & Meta */}
        <div className="flex items-center gap-4 min-w-[200px]">
           <div className="relative w-12 h-12 border border-neon-cyan/30 flex items-center justify-center shrink-0">
              <Radio className={`w-6 h-6 text-neon-cyan ${isPlaying ? 'animate-pulse' : 'opacity-20'}`} />
              <div className="absolute -top-1 -left-1 w-2 h-2 bg-neon-magenta" />
           </div>
           <div className="overflow-hidden">
              <h3 className="text-xs font-black text-neon-cyan uppercase truncate glitch-text">
                {currentTrack.title}
              </h3>
              <p className="text-[9px] font-mono text-neon-magenta uppercase tracking-widest leading-none">
                {currentTrack.artist}
              </p>
           </div>
        </div>

        {/* Progress System */}
        <div className="flex-1 w-full space-y-1">
          <div className="flex justify-between text-[8px] font-pixel text-neon-cyan/50 uppercase tracking-tighter">
            <span>TX_BITRATE: 320KBPS</span>
            <span>{formatTime(currentTime)} / {formatTime(currentTrack.duration)}</span>
          </div>
          <div className="relative h-1 w-full bg-white/5 overflow-hidden">
            <motion.div 
              initial={false}
              animate={{ width: `${progress}%` }}
              className="absolute inset-y-0 left-0 bg-neon-cyan shadow-[0_0_10px_rgba(0,255,255,0.8)]"
            />
          </div>
        </div>

        {/* Binary Controls */}
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2">
              <NavButton onClick={() => skip('backward')} icon={<SkipBack className="w-4 h-4 fill-current" />} />
              <button 
                onClick={togglePlay}
                className="w-10 h-10 flex items-center justify-center border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-colors"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
              </button>
              <NavButton onClick={() => skip('forward')} icon={<SkipForward className="w-4 h-4 fill-current" />} />
           </div>

           <div className="hidden lg:flex items-center gap-4 h-8 px-4 border-l border-neon-cyan/20">
              <AudioLines className="w-4 h-4 text-neon-magenta opacity-40" />
              <div className="w-12 h-1 bg-neon-magenta/10">
                 <div className="w-2/3 h-full bg-neon-magenta/40" />
              </div>
              <Zap className="w-3 h-3 text-neon-cyan" />
           </div>
        </div>
      </div>
    </div>
  );
}

function NavButton({ onClick, icon }: { onClick: () => void; icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className="p-1 text-neon-cyan/40 hover:text-neon-cyan transition-colors"
    >
      {icon}
    </button>
  );
}
