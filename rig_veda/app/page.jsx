'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { stages } from '@/lib/stages';

function FloatingEmoji({ emoji, delay, left }) {
  return (
    <div
      className="absolute text-2xl md:text-3xl opacity-20 pointer-events-none animate-float"
      style={{
        left: `${left}%`,
        top: `${10 + Math.random() * 70}%`,
        animationDelay: `${delay}s`,
        animationDuration: `${3 + Math.random() * 3}s`,
      }}
    >
      {emoji}
    </div>
  );
}

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const [completedStages, setCompletedStages] = useState({});

  useEffect(() => {
    setLoaded(true);
    const saved = localStorage.getItem('rig_veda_progress');
    if (saved) setCompletedStages(JSON.parse(saved));
  }, []);

  const totalStars = Object.values(completedStages).reduce((sum, s) => sum + (s || 0), 0);

  const floatingEmojis = ['🏎️', '🪐', '⚽', '🍕', '🔷', '🦁', '📅', '⭐', '🚀', '🌍'];

  return (
    <main className="min-h-dvh bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 relative overflow-hidden safe-bottom">
      {/* Floating background emojis */}
      {floatingEmojis.map((emoji, i) => (
        <FloatingEmoji key={i} emoji={emoji} delay={i * 0.5} left={5 + i * 9} />
      ))}

      {/* Stars background overlay */}
      <div className="absolute inset-0 stars-bg opacity-30" />

      <div className="relative z-10 px-4 py-6 md:py-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-8 transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-5xl md:text-6xl mb-2">🕉️</div>
          <h1 className="font-fun text-5xl md:text-7xl text-white drop-shadow-lg mb-2 tracking-wide">
            RIG VEDA
          </h1>
          <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-6 py-2 mb-3">
            <p className="text-white/90 text-lg md:text-xl font-bold">
              🌟 VEDA&apos;s Learning Adventure 🌟
            </p>
          </div>
          <p className="text-white/70 text-sm md:text-base">
            Match the cards, learn amazing facts, and collect stars!
          </p>
          {totalStars > 0 && (
            <div className="mt-3 inline-flex items-center gap-2 bg-yellow-400/20 backdrop-blur-sm rounded-full px-5 py-2">
              <span className="text-2xl">🏆</span>
              <span className="text-yellow-200 font-bold text-lg">{totalStars} Stars Collected!</span>
            </div>
          )}
        </div>

        {/* Stage Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
          {stages.map((stage, index) => {
            const stars = completedStages[stage.id] || 0;
            return (
              <Link
                key={stage.id}
                href={`/stage/${stage.id}`}
                className={`group block transition-all duration-500 ${
                  loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${150 + index * 100}ms` }}
              >
                <div className={`bg-gradient-to-br ${stage.color} rounded-2xl p-5 md:p-6 shadow-lg
                  hover:shadow-2xl hover:scale-[1.03] active:scale-[0.98] transition-all duration-200
                  border-2 border-white/20 relative overflow-hidden`}
                >
                  {/* Decorative circles */}
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full" />
                  <div className="absolute -right-2 -bottom-6 w-16 h-16 bg-white/5 rounded-full" />

                  <div className="relative flex items-center gap-4">
                    {/* Stage number badge */}
                    <div className="flex-shrink-0 w-12 h-12 md:w-14 md:h-14 bg-white/25 backdrop-blur-sm rounded-xl
                      flex items-center justify-center shadow-inner">
                      <span className="text-3xl md:text-4xl">{stage.icon}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-white/60 text-xs font-bold">STAGE {stage.id}</span>
                        {stars > 0 && (
                          <span className="text-yellow-300 text-xs">
                            {'⭐'.repeat(Math.min(stars, 3))}
                          </span>
                        )}
                      </div>
                      <h2 className="font-fun text-xl md:text-2xl text-white truncate">
                        {stage.title}
                      </h2>
                      <p className="text-white/75 text-xs md:text-sm mt-0.5">
                        {stage.subtitle}
                      </p>
                    </div>

                    {/* Arrow */}
                    <div className="flex-shrink-0 text-white/50 group-hover:text-white/90
                      group-hover:translate-x-1 transition-all text-2xl">
                      ›
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div className={`text-center mt-8 transition-all duration-700 delay-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
          <p className="text-white/40 text-xs">
            Made with ❤️ for Veda
          </p>
        </div>
      </div>
    </main>
  );
}
