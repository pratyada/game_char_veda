'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { stages } from '@/lib/stages';
import CardGame from '@/components/CardGame';
import SolarSystem from '@/components/SolarSystem';

export default function StageClient({ id }) {
  const router = useRouter();
  const [showSolarSystem, setShowSolarSystem] = useState(false);

  const stageId = parseInt(id);
  const stage = stages.find((s) => s.id === stageId);

  if (!stage) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="text-6xl mb-4">🤔</div>
          <h2 className="font-fun text-2xl text-white mb-4">Stage not found!</h2>
          <button
            onClick={() => router.push('/')}
            className="bg-white/20 text-white font-bold py-3 px-6 rounded-xl hover:bg-white/30"
          >
            ← Go Home
          </button>
        </div>
      </div>
    );
  }

  const handleBack = () => router.push('/');

  if (showSolarSystem) {
    return <SolarSystem onClose={() => setShowSolarSystem(false)} />;
  }

  return (
    <div className="page-enter">
      <CardGame
        stage={stage}
        onBack={handleBack}
        extraButton={
          stage.isSolarSystem
            ? {
                label: '🌌 Explore Solar System in 3D!',
                onClick: () => setShowSolarSystem(true),
              }
            : null
        }
      />
    </div>
  );
}
