/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameStatus, Point, GRID_SIZE, CELL_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION } from '../types';
import { Trophy, Play, RotateCcw } from 'lucide-react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const nextDirectionRef = useRef<Point>(INITIAL_DIRECTION);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const newHead = {
        x: (prevSnake[0].x + nextDirectionRef.current.x + GRID_SIZE) % GRID_SIZE,
        y: (prevSnake[0].y + nextDirectionRef.current.y + GRID_SIZE) % GRID_SIZE,
      };

      setDirection(nextDirectionRef.current);

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setStatus('GAME_OVER');
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, generateFood]);

  useEffect(() => {
    onScoreChange(score);
    if (score > highScore) setHighScore(score);
  }, [score, highScore, onScoreChange]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp':
        if (direction.y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
        if (direction.y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
        if (direction.x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
        if (direction.x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
        break;
      case ' ':
        if (status === 'PLAYING') setStatus('PAUSED');
        else if (status === 'PAUSED' || status === 'IDLE') setStatus('PLAYING');
        break;
    }
  }, [direction, status]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameLoop = useCallback((timestamp: number) => {
    if (status !== 'PLAYING') return;

    const speed = Math.max(40, 100 - Math.floor(score / 50) * 5);
    if (timestamp - lastUpdateRef.current > speed) {
      moveSnake();
      lastUpdateRef.current = timestamp;
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [status, moveSnake, score]);

  useEffect(() => {
    if (status === 'PLAYING') {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    } else {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [status, gameLoop]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }

    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.shadowBlur = isHead ? 20 : 5;
      ctx.shadowColor = isHead ? '#00ffff' : '#ff00ff';
      ctx.fillStyle = isHead ? '#00ffff' : '#ff00ff';
      ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    });

    ctx.shadowBlur = 25;
    ctx.shadowColor = '#00ffff';
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    ctx.arc(food.x * CELL_SIZE + CELL_SIZE / 2, food.y * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
  }, [snake, food]);

  useEffect(() => {
    draw();
  }, [snake, food, draw]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    nextDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setStatus('PLAYING');
    setFood(generateFood(INITIAL_SNAKE));
  };

  return (
    <div className="relative">
      <div className="bg-black relative">
        <div className="flex items-center justify-between px-3 py-1 bg-neon-cyan/10 text-[9px] font-black uppercase tracking-widest text-neon-cyan">
          <div className="flex gap-2">
            <span>[STATUS: {status}]</span>
            <span className="opacity-50">SCORE: {score.toString().padStart(4, '0')}</span>
          </div>
          <div className="flex items-center gap-1">
             <Trophy className="w-2 h-2" />
             <span>MAX: {highScore}</span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
          className="cursor-none"
        />

        <AnimatePresence>
          {(status !== 'PLAYING') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 text-center border-t border-neon-cyan/20"
            >
              <h2 className={`text-4xl font-black uppercase tracking-tighter mb-4 ${status === 'GAME_OVER' ? 'text-neon-magenta glitch-text' : 'text-neon-cyan'}`}>
                {status === 'GAME_OVER' ? 'CORE_COLLAPSE' : status === 'PAUSED' ? 'SUSPENDED' : 'READY_PLAYER_0'}
              </h2>

              <button
                onClick={status === 'GAME_OVER' || status === 'IDLE' ? resetGame : () => setStatus('PLAYING')}
                className="group relative px-10 py-4 bg-transparent border-2 border-neon-cyan text-neon-cyan font-black uppercase tracking-widest transform transition-all hover:bg-neon-cyan hover:text-black hover:scale-105 active:scale-95"
              >
                {status === 'GAME_OVER' || status === 'IDLE' ? 'INITIALIZE' : 'RESUME'}
                <div className="absolute -inset-1 border border-neon-magenta opacity-0 group-hover:opacity-100 animate-pulse" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
