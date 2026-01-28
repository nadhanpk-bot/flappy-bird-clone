'use client';

import { useState, useEffect, useCallback } from 'react';

type GameState = 'start' | 'playing' | 'gameOver';

interface Pipe {
  x: number;
  gapY: number;
  scored?: boolean; // Added for score tracking
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [birdY, setBirdY] = useState(250);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [rotation, setRotation] = useState(0);

  const GRAVITY = 0.6;
  const JUMP_STRENGTH = -10;
  const PIPE_WIDTH = 80;
  const PIPE_GAP = 180;
  const BIRD_SIZE = 40;
  const GAME_HEIGHT = 600;
  const GAME_WIDTH = 400;

  // Reset game
  const resetGame = useCallback(() => {
    setBirdY(250);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setRotation(0);
    setGameState('playing');
  }, []);

  // Jump handler
  const jump = useCallback(() => {
    if (gameState === 'start') {
      resetGame();
    } else if (gameState === 'playing') {
      setBirdVelocity(JUMP_STRENGTH);
      setRotation(-25);
    } else if (gameState === 'gameOver') {
      resetGame();
    }
  }, [gameState, resetGame]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [jump]);

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const gameLoop = setInterval(() => {
      // Update bird physics
      setBirdVelocity((v) => v + GRAVITY);
      setBirdY((y) => {
        const newY = y + birdVelocity;
        // Check ground/ceiling collision
        if (newY > GAME_HEIGHT - BIRD_SIZE || newY < 0) {
          setGameState('gameOver');
          return y;
        }
        return newY;
      });

      // Update rotation based on velocity
      setRotation((r) => Math.min(Math.max(birdVelocity * 3, -25), 90));

      // Update pipes
      setPipes((currentPipes) => {
        let newPipes = currentPipes
          .map((pipe) => ({ ...pipe, x: pipe.x - 3 }))
          .filter((pipe) => pipe.x > -PIPE_WIDTH);

        // Add new pipe
        if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < GAME_WIDTH - 250) {
          newPipes.push({
            x: GAME_WIDTH,
            gapY: Math.random() * (GAME_HEIGHT - PIPE_GAP - 100) + 50,
            scored: false, // Initialize scored status
          });
        }

        // Check collision and score
        newPipes.forEach((pipe) => {
          const birdLeft = 50;
          const birdRight = birdLeft + BIRD_SIZE;
          const birdTop = birdY;
          const birdBottom = birdY + BIRD_SIZE;

          const pipeLeft = pipe.x;
          const pipeRight = pipe.x + PIPE_WIDTH;

          // Check if bird passed pipe (for scoring)
          if (pipeRight < birdLeft && !pipe.scored) {
            setScore((s) => s + 1);
            pipe.scored = true; // Mark pipe as scored
          }

          // Check collision
          if (birdRight > pipeLeft && birdLeft < pipeRight) {
            if (birdTop < pipe.gapY || birdBottom > pipe.gapY + PIPE_GAP) {
              setGameState('gameOver');
            }
          }
        });

        return newPipes;
      });
    }, 1000 / 60); // 60 FPS

    return () => clearInterval(gameLoop);
  }, [gameState, birdVelocity, birdY]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black flex items-center justify-center p-4 overflow-hidden">
      {/* Animated background stars */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-300 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${1 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        {/* Game Container */}
        <div
          className="relative bg-black/40 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border-4 border-cyan-500/50"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
        >
          {/* Game Area */}
          <div
            className="relative w-full h-full bg-gradient-to-b from-indigo-950 via-purple-950 to-pink-950 cursor-pointer"
            onClick={jump}
          >
            {/* Grid pattern overlay */}
            <div className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'linear-gradient(cyan 1px, transparent 1px), linear-gradient(90deg, cyan 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />

            {/* Score Display */}
            {gameState === 'playing' && (
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20">
                <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 drop-shadow-[0_0_20px_rgba(0,255,255,0.8)] animate-pulse">
                  {score}
                </div>
              </div>
            )}

            {/* Bird */}
            {(gameState === 'playing' || gameState === 'gameOver') && (
              <div
                className="absolute transition-transform duration-100"
                style={{
                  left: 50,
                  top: birdY,
                  transform: `rotate(${rotation}deg)`,
                }}
              >
                <div className="relative">
                  {/* Bird glow effect */}
                  <div className="absolute inset-0 bg-yellow-400 rounded-full blur-xl opacity-60 animate-pulse" />
                  {/* Bird body */}
                  <div
                    className="relative bg-gradient-to-br from-yellow-300 via-yellow-400 to-orange-500 rounded-full border-4 border-yellow-200 shadow-lg"
                    style={{ width: BIRD_SIZE, height: BIRD_SIZE }}
                  >
                    {/* Eye */}
                    <div className="absolute top-2 right-2 w-3 h-3 bg-black rounded-full">
                      <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-white rounded-full" />
                    </div>
                    {/* Beak */}
                    <div className="absolute top-1/2 -right-2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-8 border-l-orange-600" />
                  </div>
                </div>
              </div>
            )}

            {/* Pipes */}
            {pipes.map((pipe, index) => (
              <div key={index}>
                {/* Top Pipe */}
                <div
                  className="absolute bg-gradient-to-r from-cyan-600 via-cyan-500 to-cyan-600 border-4 border-cyan-300 shadow-[0_0_20px_rgba(0,255,255,0.6)]"
                  style={{
                    left: pipe.x,
                    top: 0,
                    width: PIPE_WIDTH,
                    height: pipe.gapY,
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-cyan-400/20" />
                  {/* Pipe cap */}
                  <div
                    className="absolute bottom-0 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-cyan-500 to-cyan-400 border-4 border-cyan-300 shadow-lg"
                    style={{ width: PIPE_WIDTH + 10, height: 30 }}
                  />
                </div>

                {/* Bottom Pipe */}
                <div
                  className="absolute bg-gradient-to-r from-pink-600 via-pink-500 to-pink-600 border-4 border-pink-300 shadow-[0_0_20px_rgba(255,0,255,0.6)]"
                  style={{
                    left: pipe.x,
                    top: pipe.gapY + PIPE_GAP,
                    width: PIPE_WIDTH,
                    height: GAME_HEIGHT - (pipe.gapY + PIPE_GAP),
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-transparent to-pink-400/20" />
                  {/* Pipe cap */}
                  <div
                    className="absolute top-0 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-pink-500 to-pink-400 border-4 border-pink-300 shadow-lg"
                    style={{ width: PIPE_WIDTH + 10, height: 30 }}
                  />
                </div>
              </div>
            ))}

            {/* Start Screen */}
            {gameState === 'start' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md z-30">
                <div className="text-center space-y-8 animate-fade-in">
                  <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 drop-shadow-[0_0_30px_rgba(0,255,255,1)] animate-pulse mb-4">
                    NEON BIRD
                  </h1>
                  <div className="text-2xl text-cyan-300 font-bold drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">
                    🐦 Flappy Bird Clone 🐦
                  </div>
                  <div className="space-y-4 text-lg text-white/90">
                    <p className="flex items-center justify-center gap-3">
                      <span className="text-3xl">🖱️</span>
                      <span className="font-semibold">Click to Jump</span>
                    </p>
                    <p className="flex items-center justify-center gap-3">
                      <span className="text-3xl">⌨️</span>
                      <span className="font-semibold">Space / Arrow Up</span>
                    </p>
                  </div>
                  <button
                    onClick={jump}
                    className="mt-8 px-12 py-4 bg-gradient-to-r from-cyan-500 to-pink-500 text-white text-2xl font-black rounded-full shadow-[0_0_30px_rgba(0,255,255,0.8)] hover:shadow-[0_0_50px_rgba(0,255,255,1)] hover:scale-110 transition-all duration-300 border-4 border-white/50 animate-bounce"
                  >
                    START GAME
                  </button>
                </div>
              </div>
            )}

            {/* Game Over Screen */}
            {gameState === 'gameOver' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md z-30">
                <div className="text-center space-y-6 animate-fade-in">
                  <h2 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-400 to-purple-400 drop-shadow-[0_0_30px_rgba(255,0,0,1)] animate-pulse">
                    GAME OVER
                  </h2>
                  <div className="text-5xl font-bold text-cyan-300 drop-shadow-[0_0_20px_rgba(0,255,255,0.8)]">
                    Score: {score}
                  </div>
                  <div className="text-2xl text-white/80 font-semibold">
                    {score === 0 && "Don't give up! 💪"}
                    {score > 0 && score < 5 && "Nice try! Keep going! 🚀"}
                    {score >= 5 && score < 10 && "Great job! 🌟"}
                    {score >= 10 && score < 20 && "Awesome! You're a pro! 🔥"}
                    {score >= 20 && "LEGENDARY! 👑"}
                  </div>
                  <button
                    onClick={jump}
                    className="mt-8 px-12 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-2xl font-black rounded-full shadow-[0_0_30px_rgba(255,0,255,0.8)] hover:shadow-[0_0_50px_rgba(255,0,255,1)] hover:scale-110 transition-all duration-300 border-4 border-white/50"
                  >
                    RESTART
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions below game */}
        <div className="mt-6 text-center text-cyan-300 text-sm font-semibold drop-shadow-[0_0_10px_rgba(0,255,255,0.6)]">
          <p>Navigate through the pipes without hitting them!</p>
        </div>
      </div>
    </div>
  );
}
