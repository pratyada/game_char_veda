'use client';

import { useState } from 'react';

const planets = [
  { name: 'Sun', emoji: '☀️', color: '#FFD700', size: 60, orbit: 0, speed: 0, fact: 'A giant ball of fire - gives us light and warmth!' },
  { name: 'Mercury', emoji: '🟤', color: '#A0522D', size: 12, orbit: 70, speed: 8, fact: 'Smallest planet, closest to the Sun!' },
  { name: 'Venus', emoji: '🟡', color: '#DEB887', size: 16, orbit: 100, speed: 12, fact: 'Hottest planet and spins backwards!' },
  { name: 'Earth', emoji: '🌍', color: '#4169E1', size: 17, orbit: 135, speed: 16, fact: 'Our home! The only planet with life!' },
  { name: 'Mars', emoji: '🔴', color: '#CD5C5C', size: 14, orbit: 170, speed: 20, fact: 'The Red Planet - robots explore it!' },
  { name: 'Jupiter', emoji: '🟠', color: '#DAA520', size: 30, orbit: 215, speed: 28, fact: 'Biggest planet with a giant storm!' },
  { name: 'Saturn', emoji: '🪐', color: '#F4A460', size: 26, orbit: 265, speed: 35, fact: 'Has beautiful rings of ice and rock!' },
  { name: 'Uranus', emoji: '🔵', color: '#87CEEB', size: 20, orbit: 305, speed: 45, fact: 'Rolls on its side like a ball!' },
  { name: 'Neptune', emoji: '💙', color: '#4682B4', size: 19, orbit: 340, speed: 55, fact: 'Farthest planet - super windy and cold!' },
];

export default function SolarSystem({ onClose }) {
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const centerX = 360;
  const centerY = 360;

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col items-center overflow-hidden">
      {/* Close button */}
      <div className="w-full flex justify-between items-center px-4 py-3 relative z-20">
        <button
          onClick={onClose}
          className="text-white/80 hover:text-white font-bold text-lg"
        >
          ← Back
        </button>
        <h2 className="font-fun text-xl text-white">🌌 Solar System</h2>
        <div className="w-16" />
      </div>

      {/* Stars background */}
      <div className="absolute inset-0 stars-bg opacity-50" />

      {/* Solar System View */}
      <div className="flex-1 relative flex items-center justify-center w-full overflow-hidden">
        <div className="relative" style={{ width: '720px', height: '720px' }}>
          {/* Orbit rings */}
          {planets.slice(1).map((planet) => (
            <div
              key={`orbit-${planet.name}`}
              className="absolute border border-white/10 rounded-full"
              style={{
                width: planet.orbit * 2,
                height: planet.orbit * 2,
                left: centerX - planet.orbit,
                top: centerY - planet.orbit,
              }}
            />
          ))}

          {/* Planets */}
          {planets.map((planet) => {
            if (planet.orbit === 0) {
              // Sun
              return (
                <button
                  key={planet.name}
                  className="absolute z-10 flex items-center justify-center hover:scale-110 transition-transform"
                  style={{
                    width: planet.size,
                    height: planet.size,
                    left: centerX - planet.size / 2,
                    top: centerY - planet.size / 2,
                    filter: 'drop-shadow(0 0 20px rgba(255,215,0,0.6))',
                  }}
                  onClick={() => setSelectedPlanet(planet)}
                >
                  <span style={{ fontSize: `${planet.size * 0.8}px` }}>{planet.emoji}</span>
                </button>
              );
            }

            return (
              <div
                key={planet.name}
                className="absolute orbit-ring"
                style={{
                  width: planet.orbit * 2,
                  height: planet.orbit * 2,
                  left: centerX - planet.orbit,
                  top: centerY - planet.orbit,
                  animationDuration: `${planet.speed}s`,
                }}
              >
                <button
                  className="absolute hover:scale-125 transition-transform z-10 flex items-center justify-center"
                  style={{
                    width: planet.size,
                    height: planet.size,
                    left: planet.orbit - planet.size / 2,
                    top: -planet.size / 2,
                    filter: `drop-shadow(0 0 6px ${planet.color}80)`,
                    // Counter-rotate so planet doesn't spin with orbit
                    animation: `orbit ${planet.speed}s linear infinite reverse`,
                  }}
                  onClick={() => setSelectedPlanet(planet)}
                >
                  <span style={{ fontSize: `${planet.size * 0.9}px` }}>{planet.emoji}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Planet info popup */}
      {selectedPlanet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedPlanet(null)}
        >
          <div
            className="bg-gray-900 border border-white/20 rounded-2xl p-6 max-w-sm w-full text-center animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-6xl mb-3">{selectedPlanet.emoji}</div>
            <h3 className="font-fun text-2xl text-white mb-2">{selectedPlanet.name}</h3>
            <p className="text-gray-300 text-base leading-relaxed mb-4">{selectedPlanet.fact}</p>
            <button
              onClick={() => setSelectedPlanet(null)}
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-6 rounded-xl transition-all"
            >
              Cool! ✨
            </button>
          </div>
        </div>
      )}

      {/* Planet list at bottom */}
      <div className="w-full px-3 py-3 relative z-20">
        <div className="flex gap-2 overflow-x-auto pb-2 justify-center flex-wrap">
          {planets.map((planet) => (
            <button
              key={planet.name}
              onClick={() => setSelectedPlanet(planet)}
              className="flex flex-col items-center bg-white/10 rounded-xl px-3 py-2 hover:bg-white/20
                transition-all flex-shrink-0 min-w-[60px]"
            >
              <span className="text-xl">{planet.emoji}</span>
              <span className="text-white/70 text-[10px] font-bold mt-0.5">{planet.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
