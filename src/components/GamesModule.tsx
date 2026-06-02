/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Brain, Trophy, Timer, Sparkles, ChevronLeft, RotateCcw, AlertTriangle, ArrowUp, ArrowDown, ArrowRight, ArrowLeft } from 'lucide-react';

interface GameScoreLog {
  game: 'memory' | 'pattern' | 'focus' | 'word';
  score: number;
  level: number;
}

interface GamesModuleProps {
  onLogScore: (log: GameScoreLog) => void;
  bestScores: any[];
}

export default function GamesModule({ onLogScore, bestScores }: GamesModuleProps) {
  const [activeGame, setActiveGame] = useState<'menu' | 'memory' | 'pattern' | 'focus' | 'word'>('menu');

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-6 text-[#2D3A2C]">
      {activeGame !== 'menu' && (
        <button
          onClick={() => setActiveGame('menu')}
          className="flex items-center gap-1.5 text-[#5F7C5D] hover:text-[#4E674C] font-serif italic text-sm transition cursor-pointer"
        >
          <ChevronLeft id="games-back-icon" className="w-4 h-4" /> Back to Zen Arcade
        </button>
      )}

      {activeGame === 'menu' && (
        <div className="space-y-6">
          <div className="text-center md:text-left space-y-2">
            <span className="text-[#5F7C5D] font-serif italic text-xs tracking-wider uppercase px-3 py-1 bg-[#F5F2ED] border border-[#E5E2D9] rounded-full">
              Neuro-Enhancer Code
            </span>
            <h1 className="text-3xl font-serif text-[#2D3A2C] font-normal tracking-tight">Cognitive Fitness Training</h1>
            <p className="text-gray-500 text-sm max-w-2xl leading-relaxed">
              De-stress and sharpen your mind with science-inspired interactive training. Consistent practice strengthens focus, emotional self-regulation, and working memory recall.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Memory Match Card */}
            <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-6 shadow-xs hover:border-[#5F7C5D] transition flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-[#5F7C5D]">
                  <Brain className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">1. Memory Match</h3>
                <p className="text-xs text-gray-500 leading-normal">
                  Pair matching serene elements inside a grid using minimal moves to optimize visual working recall and memory encoding.
                </p>
                {bestScores?.length > 0 && (
                  <div className="text-[10.5px] text-[#5F7C5D] bg-[#F5F2ED] border border-[#E5E2D9] rounded-lg p-2 flex items-center justify-between font-serif italic">
                    <span>Best Score achieved:</span>
                    <span className="font-bold">
                      {Math.max(...bestScores.filter(s => s.game === 'memory').map(s => s.score), 0)} pts
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setActiveGame('memory')}
                className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic transition cursor-pointer font-medium"
              >
                Play Memory Match
              </button>
            </div>

            {/* Pattern Recall Card */}
            <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-6 shadow-xs hover:border-[#5F7C5D] transition flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-[#5F7C5D]">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">2. Pattern Recall</h3>
                <p className="text-xs text-gray-500 leading-normal">
                  Re-enact flashing grid sequences of increasing length. Promotes spatial analytics and long-term focus retention.
                </p>
                {bestScores?.length > 0 && (
                  <div className="text-[10.5px] text-[#5F7C5D] bg-[#F5F2ED] border border-[#E5E2D9] rounded-lg p-2 flex items-center justify-between font-serif italic">
                    <span>Best Score achieved:</span>
                    <span className="font-bold">
                      {Math.max(...bestScores.filter(s => s.game === 'pattern').map(s => s.score), 0)} pts
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setActiveGame('pattern')}
                className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic transition cursor-pointer font-medium"
              >
                Play Pattern Recall
              </button>
            </div>

            {/* Focus Flow D-pad Card */}
            <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-6 shadow-xs hover:border-[#5F7C5D] transition flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-[#5F7C5D]">
                  <Trophy className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">3. Focus Flow Maze</h3>
                <p className="text-xs text-gray-500 leading-normal">
                  Navigate through anxiety static rings safely using keyboard arrows or responsive D-pad buttons. Trains calmness under active stress stimulation.
                </p>
                {bestScores?.length > 0 && (
                  <div className="text-[10.5px] text-[#5F7C5D] bg-[#F5F2ED] border border-[#E5E2D9] rounded-lg p-2 flex items-center justify-between font-serif italic">
                    <span>Best Score achieved:</span>
                    <span className="font-bold">
                      {Math.max(...bestScores.filter(s => s.game === 'focus').map(s => s.score), 0)} pts
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setActiveGame('focus')}
                className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic transition cursor-pointer font-medium"
              >
                Play Focus Flow
              </button>
            </div>

            {/* Word Association Challenge */}
            <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-6 shadow-xs hover:border-[#5F7C5D] transition flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-[#5F7C5D]">
                  <Timer className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">4. Word Association</h3>
                <p className="text-xs text-gray-500 leading-normal">
                  Unleash creativity by entering as many uplifting/therapeutic words matching the anchor concept as possible.
                </p>
                {bestScores?.length > 0 && (
                  <div className="text-[10.5px] text-[#5F7C5D] bg-[#F5F2ED] border border-[#E5E2D9] rounded-lg p-2 flex items-center justify-between font-serif italic">
                    <span>Best Score achieved:</span>
                    <span className="font-bold">
                      {Math.max(...bestScores.filter(s => s.game === 'word').map(s => s.score), 0)} pts
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setActiveGame('word')}
                className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic transition cursor-pointer font-medium"
              >
                Play Word Association
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME 1: MEMORY MATCH */}
      {activeGame === 'memory' && <MemoryMatchGame onSave={(s, l) => onLogScore({ game: 'memory', score: s, level: l })} />}

      {/* GAME 2: PATTERN RECALL */}
      {activeGame === 'pattern' && <PatternRecallGame onSave={(s, l) => onLogScore({ game: 'pattern', score: s, level: l })} />}

      {/* GAME 3: FOCUS FLOW */}
      {activeGame === 'focus' && <FocusFlowGame onSave={(s, l) => onLogScore({ game: 'focus', score: s, level: l })} />}

      {/* GAME 4: WORD ASSOCIATION */}
      {activeGame === 'word' && <WordAssociationGame onSave={(s, l) => onLogScore({ game: 'word', score: s, level: l })} />}
    </div>
  );
}

/* ========================================================================= */
/* MEMORY MATCH GAME */
/* ========================================================================= */
const EMOTIONAL_EMOJIS = ['🌸', '🍂', '🌱', '☀️', '🌊', '🌲', '🏔️', '🌈'];

function MemoryMatchGame({ onSave }: { onSave: (score: number, level: number) => void }) {
  const [cards, setCards] = useState<{ id: number; symbol: string; isFlipped: boolean; isMatched: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(50);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const initGame = () => {
    const deck = [...EMOTIONAL_EMOJIS, ...EMOTIONAL_EMOJIS]
      .map((sym, index) => ({ id: index, symbol: sym, isFlipped: false, isMatched: false }))
      .sort(() => Math.random() - 0.5);

    setCards(deck);
    setFlippedIndices([]);
    setMoves(0);
    setScore(0);
    setTimeRemaining(50);
    setPlaying(true);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          endGame(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCardClick = (index: number) => {
    if (!playing || cards[index].isFlipped || cards[index].isMatched || flippedIndices.length >= 2) return;

    const updatedCards = [...cards];
    updatedCards[index].isFlipped = true;
    setCards(updatedCards);

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = nextFlipped;
      if (cards[first].symbol === cards[second].symbol) {
        setTimeout(() => {
          const matchedDeck = [...cards];
          matchedDeck[first].isMatched = true;
          matchedDeck[second].isMatched = true;
          setCards(matchedDeck);
          setFlippedIndices([]);

          const addedPoints = Math.max(100 - moves * 3, 20);
          setScore(s => s + addedPoints);

          if (matchedDeck.every(c => c.isMatched)) {
            endGame(true, addedPoints);
          }
        }, 500);
      } else {
        setTimeout(() => {
          const resetDeck = [...cards];
          resetDeck[first].isFlipped = false;
          resetDeck[second].isFlipped = false;
          setCards(resetDeck);
          setFlippedIndices([]);
        }, 1200);
      }
    }
  };

  const endGame = (win: boolean, lastPts = 0) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPlaying(false);
    if (win) {
      const finalVal = score + lastPts + timeRemaining * 5;
      setScore(finalVal);
      onSave(finalVal, level);
    } else {
      onSave(score, level);
    }
  };

  useEffect(() => {
    initGame();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 sm:p-6 space-y-4 shadow-3xs animate-fade-in text-[#2D3A2C]">
      <div className="flex flex-wrap items-center justify-between border-b border-[#E5E2D9] pb-4 gap-2">
        <div>
          <h2 className="text-xl font-serif text-[#2D3A2C]">Memory Match Game</h2>
          <p className="text-xs text-gray-500">Pair matching nature elements to steady your mind.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1.5 rounded-full">
            Score: <span className="font-bold text-[#5F7C5D]">{score}</span>
          </div>
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1.5 rounded-full flex items-center gap-1">
            <Timer className="w-3.5 h-3.5 text-[#5F7C5D]" />
            Time: <span className="font-bold text-[#5F7C5D]">{timeRemaining}s</span>
          </div>
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1.5 rounded-full">
            Moves: <span className="font-bold text-gray-600">{moves}</span>
          </div>
        </div>
      </div>

      {!playing ? (
        <div className="text-center py-10 space-y-4">
          <Trophy className="w-12 h-12 text-[#5F7C5D] mx-auto" />
          <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">Game Over!</h3>
          <p className="text-sm text-gray-500">
            {cards.every(c => c.isMatched)
              ? `Amazing work! You collected ${score} points in MindBloom match.`
              : 'Time limit reached. Keep practicing to build recall strength!'}
          </p>
          <button
            onClick={() => {
              setLevel(prev => prev + 1);
              initGame();
            }}
            className="px-6 py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic font-medium transition cursor-pointer"
          >
            Play Again (Next Level)
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3 max-w-sm mx-auto aspect-square py-4">
          {cards.map((card, i) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(i)}
              className={`text-2xl rounded-xl transition-all duration-300 flex items-center justify-center cursor-pointer border ${
                card.isFlipped || card.isMatched
                  ? 'bg-[#F5F2ED] border-[#5F7C5D] scale-100 rotate-0'
                  : 'bg-[#5F7C5D] hover:bg-[#4E674C] border-[#E5E2D9] text-transparent scale-95 hover:scale-100 shadow-3xs'
              }`}
              style={{ minHeight: '65px' }}
            >
              {card.isFlipped || card.isMatched ? card.symbol : '🌸'}
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-center">
        <button
          onClick={initGame}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#5F7C5D] cursor-pointer font-serif italic transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restart Session
        </button>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* PATTERN RECALL GAME (Sequencer) */
/* ========================================================================= */
function PatternRecallGame({ onSave }: { onSave: (score: number, level: number) => void }) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [activeSquare, setActiveSquare] = useState<number | null>(null);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [stage, setStage] = useState<'showing' | 'input' | 'ended'>('showing');
  const [statusText, setStatusText] = useState('Watch closely!');

  const playSequence = async (seq: number[]) => {
    setStage('showing');
    setStatusText('Watch closely to memorize...');
    for (let i = 0; i < seq.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      setActiveSquare(seq[i]);
      await new Promise(r => setTimeout(r, 600));
      setActiveSquare(null);
    }
    setStage('input');
    setStatusText('Now, repeat the exact sequence!');
  };

  const startLevel = (nextLvl: number) => {
    const nextSeq = [...sequence, Math.floor(Math.random() * 9)];
    setSequence(nextSeq);
    setUserSequence([]);
    setLevel(nextLvl);
    playSequence(nextSeq);
  };

  const initGame = () => {
    setLevel(1);
    setScore(0);
    const initialSeq = [Math.floor(Math.random() * 9)];
    setSequence(initialSeq);
    setUserSequence([]);
    setStage('showing');
    playSequence(initialSeq);
  };

  const handleSquareClick = (index: number) => {
    if (stage !== 'input') return;

    setActiveSquare(index);
    setTimeout(() => setActiveSquare(null), 250);

    const nextUser = [...userSequence, index];
    setUserSequence(nextUser);

    const step = nextUser.length - 1;
    if (nextUser[step] !== sequence[step]) {
      setStage('ended');
      setStatusText('Sequence broken! Calm your breath and try again.');
      onSave(score, level);
      return;
    }

    if (nextUser.length === sequence.length) {
      const bonus = level * 100;
      setScore(s => s + bonus);
      setStatusText(`Brilliant! Level ${level} cleared!`);
      setTimeout(() => {
        startLevel(level + 1);
      }, 1000);
    }
  };

  useEffect(() => {
    initGame();
  }, []);

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 sm:p-6 space-y-4 shadow-3xs animate-fade-in text-[#2D3A2C]">
      <div className="flex flex-wrap items-center justify-between border-b border-[#E5E2D9] pb-4 gap-2">
        <div>
          <h2 className="text-xl font-serif text-[#2D3A2C]">Pattern Recall Game</h2>
          <p className="text-xs text-gray-500">Train spatial sequencing and working memory strength.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3 py-1 text-[#5F7C5D] rounded-full">
            Level: <span className="font-bold">{level}</span>
          </div>
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3 py-1 text-[#5F7C5D] rounded-full">
            Score: <span className="font-bold">{score}</span>
          </div>
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3 py-1 text-[#2D3A2C] rounded-full">
            Length: <span className="font-bold">{sequence.length}</span>
          </div>
        </div>
      </div>

      <div className="text-center py-1">
        <p className={`text-sm font-serif italic ${stage === 'showing' ? 'text-amber-600' : stage === 'ended' ? 'text-rose-500' : 'text-[#5F7C5D] animate-pulse font-semibold'}`}>
          {statusText}
        </p>
      </div>

      {stage === 'ended' ? (
        <div className="text-center py-6 space-y-4 max-w-sm mx-auto">
          <AlertTriangle className="w-11 h-11 text-rose-500 mx-auto" />
          <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">Sequence Broken</h3>
          <p className="text-xs text-gray-400">You scored {score} points on MindBloom Recall.</p>
          <button
            onClick={initGame}
            className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic transition cursor-pointer font-medium"
          >
            Restart Mind Sequence
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto py-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <button
              key={i}
              onClick={() => handleSquareClick(i)}
              className={`aspect-square rounded-xl shadow-3xs border transition-all duration-200 cursor-pointer ${
                activeSquare === i
                  ? 'bg-amber-300 border-[#5F7C5D] scale-105 shadow-md'
                  : 'bg-[#5F7C5D] hover:bg-[#4E674C] border-[#5F7C5D]/40'
              }`}
            />
          ))}
        </div>
      )}

      <div className="text-center">
        <span className="text-[11px] text-gray-400 font-serif italic">Watch the tiles illuminate, then replay in order.</span>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* FOCUS FLOW GAME (Tactile Maze Grid) */
/* ========================================================================= */
const GRID_SIZE = 6;

function FocusFlowGame({ onSave }: { onSave: (score: number, level: number) => void }) {
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [targetPos, setTargetPos] = useState({ x: 5, y: 5 });
  const [obstacles, setObstacles] = useState<{ x: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameState, setGameState] = useState<'playing' | 'cleared' | 'hit'>('playing');

  const generateObstacles = () => {
    const list: { x: number; y: number }[] = [];
    const count = 3 + level;
    while (list.length < count) {
      const obstacle = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isStart = obstacle.x === 0 && obstacle.y === 0;
      const isTarget = obstacle.x === 5 && obstacle.y === 5;
      const alreadyAdded = list.some(o => o.x === obstacle.x && o.y === obstacle.y);
      if (!isStart && !isTarget && !alreadyAdded) {
        list.push(obstacle);
      }
    }
    setObstacles(list);
  };

  const movePlayer = (dx: number, dy: number) => {
    if (gameState !== 'playing') return;

    setPlayerPos(prev => {
      const nx = Math.max(0, Math.min(GRID_SIZE - 1, prev.x + dx));
      const ny = Math.max(0, Math.min(GRID_SIZE - 1, prev.y + dy));

      const hitObstacle = obstacles.some(o => o.x === nx && o.y === ny);
      if (hitObstacle) {
        setGameState('hit');
        onSave(score, level);
        return prev;
      }

      if (nx === targetPos.x && ny === targetPos.y) {
        const addedScore = level * 200;
        setScore(s => s + addedScore);
        setGameState('cleared');
        onSave(score + addedScore, level);
      }

      return { x: nx, y: ny };
    });
  };

  const nextLevel = () => {
    setLevel(prev => prev + 1);
    setPlayerPos({ x: 0, y: 0 });
    setGameState('playing');
  };

  const restartGame = () => {
    setLevel(1);
    setScore(0);
    setPlayerPos({ x: 0, y: 0 });
    setGameState('playing');
  };

  useEffect(() => {
    generateObstacles();
  }, [level]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW'].includes(e.code)) movePlayer(0, -1);
      if (['ArrowDown', 'KeyS'].includes(e.code)) movePlayer(0, 1);
      if (['ArrowLeft', 'KeyA'].includes(e.code)) movePlayer(-1, 0);
      if (['ArrowRight', 'KeyD'].includes(e.code)) movePlayer(1, 0);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, obstacles, gameState]);

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 sm:p-6 space-y-4 shadow-3xs text-[#2D3A2C] animate-fade-in">
      <div className="flex flex-wrap items-center justify-between border-b border-[#E5E2D9] pb-4 gap-2">
        <div>
          <h2 className="text-xl font-serif text-[#2D3A2C]">Focus Flow Maze</h2>
          <p className="text-xs text-gray-500">Steer the calm water drop to the blue MindBloom bloom safely.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1.5 rounded-full text-[#5F7C5D]">
            Level: <span className="font-bold">{level}</span>
          </div>
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1.5 rounded-full text-[#5F7C5D]">
            Focus Points: <span className="font-bold">{score}</span>
          </div>
        </div>
      </div>

      <div className="max-w-[240px] mx-auto">
        <div className="grid grid-cols-6 gap-1.5 bg-[#F5F2ED]/60 rounded-xl p-2.5 border border-[#E5E2D9]">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isUser = playerPos.x === x && playerPos.y === y;
            const isTarget = targetPos.x === x && targetPos.y === y;
            const isObstacle = obstacles.some(o => o.x === x && o.y === y);

            return (
              <div
                key={i}
                className={`aspect-square rounded-lg flex items-center justify-center text-sm transition-all duration-150 ${
                  isUser
                    ? 'bg-[#5F7C5D] scale-105 shadow-3xs text-white'
                    : isTarget
                    ? 'bg-sky-100 text-sky-700 animate-pulse border border-sky-305'
                    : isObstacle
                    ? 'bg-rose-50 border border-rose-100 text-rose-500'
                    : 'bg-[#FDFCF9] border border-[#E5E2D9]'
                }`}
              >
                {isUser ? '💧' : isTarget ? '🌸' : isObstacle ? '⛈️' : ''}
              </div>
            );
          })}
        </div>
      </div>

      {/* D-Pad Buttons for Touch / Mobile Screens */}
      <div className="flex flex-col items-center gap-1.5 py-1">
        <button
          onClick={() => movePlayer(0, -1)}
          className="w-12 h-12 bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D3A2C] hover:bg-[#E5E2D9] rounded-full flex items-center justify-center transition cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div className="flex gap-4">
          <button
            onClick={() => movePlayer(-1, 0)}
            className="w-12 h-12 bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D3A2C] hover:bg-[#E5E2D9] rounded-full flex items-center justify-center transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => movePlayer(1, 0)}
            className="w-12 h-12 bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D3A2C] hover:bg-[#E5E2D9] rounded-full flex items-center justify-center transition cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        <button
          onClick={() => movePlayer(0, 1)}
          className="w-12 h-12 bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D3A2C] hover:bg-[#E5E2D9] rounded-full flex items-center justify-center transition cursor-pointer"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
      </div>

      {gameState === 'hit' && (
        <div className="text-center space-y-3 bg-rose-50/50 rounded-xl p-4 border border-rose-100 max-w-sm mx-auto">
          <p className="text-xs font-semibold text-rose-700">You touched anxiety static storms! Deep breaths and retry.</p>
          <button
            onClick={restartGame}
            className="px-5 py-2 bg-[#5F7C5D] text-white rounded-full text-xs font-serif italic cursor-pointer font-medium"
          >
            Clear Mind & Retry
          </button>
        </div>
      )}

      {gameState === 'cleared' && (
        <div className="text-center space-y-3 bg-[#F5F2ED] rounded-xl p-4 border border-[#E5E2D9] max-w-sm mx-auto">
          <p className="text-xs font-serif italic text-[#5F7C5D] font-semibold">Level Cleared! Clean focus maintained.</p>
          <button
            onClick={nextLevel}
            className="px-5 py-2 bg-[#5F7C5D] hover:bg-[#4E674C] text-white rounded-full text-xs font-serif italic cursor-pointer animate-bounce font-medium"
          >
            Continue to Next Level
          </button>
        </div>
      )}

      <div className="text-center text-[10px] text-gray-400 font-serif italic">
        Use arrows on keyboard, WASD controls, or the on-screen buttons above.
      </div>
    </div>
  );
}

/* ========================================================================= */
/* WORD ASSOCIATION CHALLENGE */
/* ========================================================================= */
const ANCHOR_CONCEPTS = [
  { term: 'SERENITY', associations: ['calm', 'peace', 'still', 'quiet', 'meditation', 'relaxation', 'sleep', 'ocean', 'breeze', 'forest', 'harmony', 'zen'] },
  { term: 'ANXIETY', associations: ['fear', 'stress', 'tension', 'panic', 'heartbeat', 'breath', 'mindful', 'relax', 'calm', 'ground', 'safe', 'worry'] },
  { term: 'RENEWAL', associations: ['spring', 'blossom', 'growth', 'sprout', 'energy', 'bloom', 'morning', 'fresh', 'healing', 'reset', 'strength', 'hope'] },
  { term: 'FOCUS', associations: ['clarity', 'study', 'mind', 'learning', 'sharp', 'attention', 'productivity', 'task', 'vision', 'goals', 'brain', 'logic'] }
];

function WordAssociationGame({ onSave }: { onSave: (score: number, level: number) => void }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [enteredWords, setEnteredWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);
  const [level, setLevel] = useState(1);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const concept = ANCHOR_CONCEPTS[roundIdx % ANCHOR_CONCEPTS.length];

  const handleWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWord = userInput.trim().toLowerCase();
    if (!cleanWord) return;

    if (enteredWords.includes(cleanWord)) {
      setUserInput('');
      return;
    }

    const isAssociated = concept.associations.includes(cleanWord);
    if (isAssociated) {
      setScore(s => s + 50);
      setEnteredWords(prev => [...prev, cleanWord]);
    }
    setUserInput('');

    if (enteredWords.length >= 3) {
      setSolved(true);
      if (timerRef.current) clearInterval(timerRef.current);
      onSave(score + 100, level);
    }
  };

  const nextConcept = () => {
    setRoundIdx(prev => prev + 1);
    setEnteredWords([]);
    setSolved(false);
    setTimeRemaining(30);
    startTimer();
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setSolved(true);
          onSave(score, level);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [roundIdx]);

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 sm:p-6 space-y-4 shadow-3xs animate-fade-in text-[#2D3A2C]">
      <div className="flex flex-wrap items-center justify-between border-b border-[#E5E2D9] pb-4 gap-2">
        <div>
          <h2 className="text-xl font-serif text-[#2D3A2C]">Word Association</h2>
          <p className="text-xs text-gray-500">Stimulate wellness neural pathways with word pairing.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1 text-[#5F7C5D] rounded-full">
            Score: <span className="font-bold">{score}</span>
          </div>
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] px-3.5 py-1.5 text-[#2D3A2C] rounded-full flex items-center gap-1">
            <Timer className="w-3.5 h-3.5 text-[#5F7C5D]" />
            Remaining: <span className="font-bold">{timeRemaining}s</span>
          </div>
        </div>
      </div>

      <div className="text-center py-4 bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl">
        <span className="text-[10px] text-[#5F7C5D] tracking-widest font-serif font-bold uppercase">Anchor Concept</span>
        <h3 className="text-2xl font-serif text-[#2D3A2C] mt-1 font-normal">{concept.term}</h3>
      </div>

      {!solved ? (
        <form onSubmit={handleWordSubmit} className="space-y-4 max-w-sm mx-auto">
          <div className="space-y-1">
            <label className="block text-xs font-serif font-medium text-gray-500">Enter matching cognitive association:</label>
            <input
              type="text"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              placeholder="e.g. calm, peace, blossom..."
              className="w-full text-center px-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-xs focus:outline-hidden focus:border-[#5F7C5D]"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic font-medium transition cursor-pointer"
          >
            Submit Association
          </button>
        </form>
      ) : (
        <div className="text-center py-6 space-y-3 max-w-sm mx-auto">
          <h4 className="text-md font-serif font-semibold text-[#5F7C5D]">Excellent Creativity! 🎉</h4>
          <p className="text-xs text-gray-500">You generated {enteredWords.length} semantic connections for {concept.term}.</p>
          <button
            onClick={nextConcept}
            className="w-full py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic font-medium transition cursor-pointer"
          >
            Next Anchor Level
          </button>
        </div>
      )}

      {enteredWords.length > 0 && (
        <div className="space-y-2 max-w-md mx-auto">
          <span className="text-xs font-serif font-medium text-gray-400">Accepted associated paths:</span>
          <div className="flex flex-wrap gap-2">
            {enteredWords.map((word, index) => (
              <span key={index} className="text-xs inline-flex items-center gap-1 px-3 py-1 bg-[#F5F2ED] text-[#5F7C5D] rounded-full font-serif font-medium border border-[#E5E2D9] animate-slide-in">
                ✨ {word}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
