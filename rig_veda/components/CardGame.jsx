'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Confetti from './Confetti';

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function playSound(type) {
  if (typeof window === 'undefined') return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.value = 0.1;

    if (type === 'flip') {
      osc.frequency.value = 600;
      osc.type = 'sine';
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'match') {
      osc.frequency.value = 523;
      osc.type = 'sine';
      gain.gain.value = 0.15;
      osc.start();
      setTimeout(() => { osc.frequency.value = 659; }, 100);
      setTimeout(() => { osc.frequency.value = 784; }, 200);
      osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'win') {
      osc.frequency.value = 523;
      osc.type = 'triangle';
      gain.gain.value = 0.12;
      osc.start();
      setTimeout(() => { osc.frequency.value = 659; }, 150);
      setTimeout(() => { osc.frequency.value = 784; }, 300);
      setTimeout(() => { osc.frequency.value = 1047; }, 450);
      osc.stop(ctx.currentTime + 0.7);
    } else if (type === 'wrong') {
      osc.frequency.value = 300;
      osc.type = 'sawtooth';
      gain.gain.value = 0.05;
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch (e) {
    // Audio not supported
  }
}

export default function CardGame({ stage, onBack, extraButton }) {
  const [difficulty, setDifficulty] = useState(null);
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [showFact, setShowFact] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [mode, setMode] = useState('choose'); // 'choose', 'learn', 'play'
  const [learnIndex, setLearnIndex] = useState(0);
  const lockRef = useRef(false);

  const stageCards = stage.cards;

  const startGame = useCallback((diff) => {
    const numPairs = diff === 'easy' ? 6 : diff === 'medium' ? 8 : 10;
    const selected = shuffleArray(stageCards).slice(0, Math.min(numPairs, stageCards.length));
    const pairs = shuffleArray([
      ...selected.map((c, i) => ({ ...c, pairIndex: i, uid: `${c.id}-a` })),
      ...selected.map((c, i) => ({ ...c, pairIndex: i, uid: `${c.id}-b` })),
    ]);
    setCards(pairs);
    setFlippedIndices([]);
    setMatchedIds(new Set());
    setMoves(0);
    setGameWon(false);
    setShowFact(null);
    setDifficulty(diff);
    setMode('play');
    lockRef.current = false;
  }, [stageCards]);

  const handleCardClick = useCallback((index) => {
    if (lockRef.current) return;
    if (flippedIndices.includes(index)) return;
    if (matchedIds.has(cards[index]?.id)) return;

    playSound('flip');
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      lockRef.current = true;
      setMoves((m) => m + 1);
      const [first, second] = newFlipped;
      const card1 = cards[first];
      const card2 = cards[second];

      if (card1.id === card2.id) {
        // Match!
        setTimeout(() => {
          playSound('match');
          const newMatched = new Set(matchedIds);
          newMatched.add(card1.id);
          setMatchedIds(newMatched);
          setFlippedIndices([]);
          setShowFact(card1);
          lockRef.current = false;

          // Check win
          const totalPairs = cards.length / 2;
          if (newMatched.size === totalPairs) {
            setTimeout(() => {
              playSound('win');
              setGameWon(true);
              setShowFact(null);
              // Save progress
              const progress = JSON.parse(localStorage.getItem('rig_veda_progress') || '{}');
              const stars = moves + 1 <= totalPairs * 1.5 ? 3 : moves + 1 <= totalPairs * 2 ? 2 : 1;
              progress[stage.id] = Math.max(progress[stage.id] || 0, stars);
              localStorage.setItem('rig_veda_progress', JSON.stringify(progress));
            }, 800);
          }
        }, 400);
      } else {
        // No match
        setTimeout(() => {
          playSound('wrong');
          setFlippedIndices([]);
          lockRef.current = false;
        }, 800);
      }
    }
  }, [flippedIndices, matchedIds, cards, moves, stage.id]);

  const totalPairs = cards.length / 2;
  const stars = moves <= totalPairs * 1.5 ? 3 : moves <= totalPairs * 2 ? 2 : 1;
  const getCols = () => {
    const total = cards.length;
    if (total <= 12) return 3;
    if (total <= 16) return 4;
    return 4;
  };

  // LEARN MODE
  if (mode === 'learn') {
    const card = stageCards[learnIndex];
    return (
      <div className={`min-h-dvh ${stage.bgColor} relative overflow-hidden page-enter`}>
        <div className="absolute inset-0 stars-bg opacity-10" />
        <div className="relative z-10 px-4 py-6 max-w-lg mx-auto">
          <button onClick={() => setMode('choose')} className="text-white/80 hover:text-white mb-4 text-lg font-bold">
            ← Back
          </button>
          <h2 className="font-fun text-3xl text-white text-center mb-6">
            📚 Learn: {stage.title}
          </h2>

          <div className="bg-white rounded-3xl p-8 shadow-2xl text-center animate-pop">
            <div className="text-8xl mb-4">{card.emoji}</div>
            <h3 className="font-fun text-3xl text-gray-800 mb-3">{card.name}</h3>
            <p className="text-gray-600 text-lg leading-relaxed">{card.fact}</p>
          </div>

          <div className="flex justify-between items-center mt-6">
            <button
              onClick={() => setLearnIndex(Math.max(0, learnIndex - 1))}
              disabled={learnIndex === 0}
              className="bg-white/30 hover:bg-white/40 disabled:opacity-30 text-white font-bold py-3 px-6 rounded-xl text-xl transition-all"
            >
              ← Prev
            </button>
            <span className="text-white/80 font-bold">
              {learnIndex + 1} / {stageCards.length}
            </span>
            <button
              onClick={() => setLearnIndex(Math.min(stageCards.length - 1, learnIndex + 1))}
              disabled={learnIndex === stageCards.length - 1}
              className="bg-white/30 hover:bg-white/40 disabled:opacity-30 text-white font-bold py-3 px-6 rounded-xl text-xl transition-all"
            >
              Next →
            </button>
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            {stageCards.map((_, i) => (
              <button
                key={i}
                onClick={() => setLearnIndex(i)}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === learnIndex ? 'bg-white scale-125' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // CHOOSE MODE (difficulty + learn option)
  if (mode === 'choose') {
    return (
      <div className={`min-h-dvh ${stage.bgColor} relative overflow-hidden page-enter`}>
        <div className="absolute inset-0 stars-bg opacity-10" />
        <div className="relative z-10 px-4 py-6 max-w-lg mx-auto">
          <button onClick={onBack} className="text-white/80 hover:text-white mb-4 text-lg font-bold">
            ← Home
          </button>

          <div className="text-center mb-8">
            <div className="text-6xl mb-3 animate-bounce-slow">{stage.icon}</div>
            <h1 className="font-fun text-4xl md:text-5xl text-white drop-shadow-md mb-2">
              {stage.title}
            </h1>
            <p className="text-white/80 text-lg">{stage.description}</p>
          </div>

          {/* Extra button (e.g., Solar System explorer) */}
          {extraButton && (
            <button
              onClick={extraButton.onClick}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:brightness-110 text-white rounded-2xl p-5 mb-4
                flex items-center gap-4 transition-all hover:scale-[1.02] active:scale-[0.98] border border-white/20 shadow-lg"
            >
              <span className="text-4xl">🪐</span>
              <div className="text-left">
                <h3 className="font-fun text-xl">{extraButton.label}</h3>
                <p className="text-white/80 text-sm">Watch planets orbit the Sun!</p>
              </div>
            </button>
          )}

          {/* Learn button */}
          <button
            onClick={() => { setLearnIndex(0); setMode('learn'); }}
            className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white rounded-2xl p-5 mb-4
              flex items-center gap-4 transition-all hover:scale-[1.02] active:scale-[0.98] border border-white/20"
          >
            <span className="text-4xl">📚</span>
            <div className="text-left">
              <h3 className="font-fun text-xl">Learn First!</h3>
              <p className="text-white/70 text-sm">Browse all cards and learn fun facts</p>
            </div>
          </button>

          {/* Difficulty buttons */}
          <div className="space-y-3">
            <h3 className="font-fun text-xl text-white text-center mt-6 mb-3">🎮 Play the Match Game!</h3>
            {[
              { key: 'easy', label: '🌟 Easy', desc: '6 pairs - Perfect to start!', color: 'from-green-400 to-emerald-500' },
              { key: 'medium', label: '⭐ Medium', desc: '8 pairs - A bit more challenging!', color: 'from-blue-400 to-indigo-500' },
              { key: 'hard', label: '🔥 Hard', desc: '10 pairs - For super brains!', color: 'from-orange-400 to-red-500' },
            ].map((d) => (
              <button
                key={d.key}
                onClick={() => startGame(d.key)}
                className={`w-full bg-gradient-to-r ${d.color} hover:brightness-110 text-white rounded-2xl p-4
                  flex items-center justify-between transition-all hover:scale-[1.02] active:scale-[0.98]
                  shadow-lg border border-white/20`}
              >
                <div className="text-left">
                  <h3 className="font-fun text-lg">{d.label}</h3>
                  <p className="text-white/80 text-xs">{d.desc}</p>
                </div>
                <span className="text-2xl">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // PLAY MODE
  return (
    <div className={`min-h-dvh ${stage.bgColor} relative overflow-hidden`}>
      <div className="absolute inset-0 stars-bg opacity-10" />
      <Confetti show={gameWon} />

      <div className="relative z-10 px-3 py-4 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setMode('choose')}
            className="text-white/80 hover:text-white font-bold text-base"
          >
            ← Back
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 flex items-center gap-2">
              <span className="text-lg">🎯</span>
              <span className="text-white font-bold text-sm">{matchedIds.size}/{totalPairs}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 flex items-center gap-2">
              <span className="text-lg">👆</span>
              <span className="text-white font-bold text-sm">{moves}</span>
            </div>
          </div>
        </div>

        {/* Card Grid */}
        <div
          className="grid gap-2.5 md:gap-3 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${getCols()}, 1fr)`,
            maxWidth: getCols() === 3 ? '360px' : '480px',
          }}
        >
          {cards.map((card, index) => {
            const isFlipped = flippedIndices.includes(index);
            const isMatched = matchedIds.has(card.id);
            const showFace = isFlipped || isMatched;

            return (
              <div
                key={card.uid}
                className="card-container aspect-[3/4] cursor-pointer animate-pop"
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => handleCardClick(index)}
              >
                <div className={`card-inner ${showFace ? 'flipped' : ''}`}>
                  {/* Card Back (face down) */}
                  <div className={`card-front bg-gradient-to-br ${stage.cardBg} border-2 border-white/60
                    shadow-lg card-pulse flex flex-col items-center justify-center`}>
                    <span className="text-3xl md:text-4xl opacity-40">{stage.icon}</span>
                    <span className="text-[10px] text-gray-400 font-bold mt-1">TAP ME!</span>
                  </div>

                  {/* Card Face (face up) */}
                  <div className={`card-back bg-white border-2 shadow-lg flex flex-col items-center justify-center p-2
                    ${isMatched ? 'border-green-400 card-matched' : 'border-white/80'}`}>
                    <span className="text-4xl md:text-5xl mb-1">{card.emoji}</span>
                    <span className="text-[10px] md:text-xs font-bold text-gray-700 text-center leading-tight">
                      {card.name}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Fact popup */}
        {showFact && !gameWon && (
          <div className="fixed inset-x-0 bottom-0 z-40 p-4 animate-slide-up">
            <div className="max-w-md mx-auto bg-white rounded-2xl p-4 shadow-2xl flex items-center gap-3">
              <span className="text-4xl flex-shrink-0">{showFact.emoji}</span>
              <div>
                <h4 className="font-fun text-base text-gray-800">{showFact.name}</h4>
                <p className="text-gray-600 text-xs">{showFact.fact}</p>
              </div>
              <button
                onClick={() => setShowFact(null)}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Win Screen */}
        {gameWon && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-pop">
              <div className="text-6xl mb-3">🎉</div>
              <h2 className="font-fun text-3xl text-gray-800 mb-2">Amazing, VEDA!</h2>
              <p className="text-gray-600 mb-4">
                You matched all {totalPairs} pairs in {moves} moves!
              </p>
              <div className="text-4xl mb-4">
                {'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => startGame(difficulty)}
                  className={`w-full bg-gradient-to-r ${stage.color} text-white font-fun text-lg
                    py-3 rounded-xl hover:brightness-110 transition-all active:scale-95`}
                >
                  🔄 Play Again!
                </button>
                <button
                  onClick={() => setMode('choose')}
                  className="w-full bg-gray-100 text-gray-700 font-fun text-lg
                    py-3 rounded-xl hover:bg-gray-200 transition-all active:scale-95"
                >
                  ← Choose Difficulty
                </button>
                <button
                  onClick={onBack}
                  className="w-full text-gray-500 font-bold text-sm py-2 hover:text-gray-700 transition-all"
                >
                  🏠 Back to Home
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
