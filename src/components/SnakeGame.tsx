import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Point {
  x: number;
  y: number;
}

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  onHighScoreChange: (highScore: number) => void;
}

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame({ onScoreChange, onHighScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    onScoreChange(score);
  }, [score, onScoreChange]);

  useEffect(() => {
    onHighScoreChange(highScore);
  }, [highScore, onHighScoreChange]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (gameOver) resetGame();
          else setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameOver]);

  const moveSnake = useCallback(() => {
    if (isPaused || gameOver) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        if (score > highScore) setHighScore(score);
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
  }, [direction, food, gameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, 150);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const blockSize = canvas.width / GRID_SIZE;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * blockSize, 0);
        ctx.lineTo(i * blockSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * blockSize);
        ctx.lineTo(canvas.width, i * blockSize);
        ctx.stroke();
    }

    ctx.fillStyle = '#d946ef';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#d946ef';
    ctx.beginPath();
    ctx.arc(
      food.x * blockSize + blockSize / 2,
      food.y * blockSize + blockSize / 2,
      blockSize / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    snake.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#06b6d4' : 'rgba(6, 182, 212, 0.4)';
      if (i === 0) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#06b6d4';
      }
      ctx.fillRect(
        segment.x * blockSize + 2,
        segment.y * blockSize + 2,
        blockSize - 4,
        blockSize - 4
      );
      ctx.shadowBlur = 0;
    });
  }, [snake, food]);

  return (
    <div className="relative group">
      <div className="relative w-full max-w-[512px] aspect-square border-2 border-arcade-border bg-black/40 rounded shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={512}
          height={512}
          className="w-full h-full cursor-crosshair"
        />

        <div className="absolute bottom-2 left-2 font-mono text-[8px] text-gray-600">
          X: {snake[0].x.toString().padStart(2, '0')} Y: {snake[0].y.toString().padStart(2, '0')}
        </div>

        <AnimatePresence>
          {(isPaused || gameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
            >
              {gameOver ? (
                <div className="text-center space-y-4">
                  <h2 className="text-4xl font-black uppercase italic italic text-transparent bg-clip-text bg-gradient-to-r from-arcade-cyan to-arcade-fuchsia">
                    TERMINATED
                  </h2>
                  <button
                    onClick={resetGame}
                    className="px-8 py-2 border-2 border-arcade-fuchsia text-arcade-fuchsia uppercase text-xs tracking-[0.2em] font-bold hover:bg-fuchsia-500 hover:text-black transition-all"
                  >
                    Resurrect
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <h2 className="text-4xl font-black uppercase italic text-transparent bg-clip-text bg-gradient-to-r from-arcade-cyan to-arcade-fuchsia">
                    READY?
                  </h2>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="px-8 py-2 border-2 border-arcade-cyan text-arcade-cyan uppercase text-xs tracking-[0.2em] font-bold hover:bg-cyan-500 hover:text-black transition-all"
                  >
                    IGNITE
                  </button>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">Press Space to Start</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
