'use client';

import { useEffect, useState } from 'react';

const COLORS = ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#0088ff', '#ff00ff', '#ff44aa', '#44ffaa'];
const SHAPES = ['square', 'circle', 'triangle'];

function ConfettiPiece({ index, total }) {
  const color = COLORS[index % COLORS.length];
  const shape = SHAPES[index % SHAPES.length];
  const left = Math.random() * 100;
  const duration = 2 + Math.random() * 3;
  const delay = Math.random() * 1.5;
  const size = 6 + Math.random() * 10;
  const rotation = Math.random() * 360;

  const shapeStyle = {
    position: 'fixed',
    left: `${left}%`,
    top: '-20px',
    width: `${size}px`,
    height: shape === 'circle' ? `${size}px` : `${size * 1.2}px`,
    backgroundColor: shape !== 'triangle' ? color : 'transparent',
    borderRadius: shape === 'circle' ? '50%' : '0',
    borderLeft: shape === 'triangle' ? `${size / 2}px solid transparent` : undefined,
    borderRight: shape === 'triangle' ? `${size / 2}px solid transparent` : undefined,
    borderBottom: shape === 'triangle' ? `${size}px solid ${color}` : undefined,
    transform: `rotate(${rotation}deg)`,
    zIndex: 9999,
    pointerEvents: 'none',
    animationDuration: `${duration}s`,
    animationDelay: `${delay}s`,
  };

  return <div className="confetti-piece" style={shapeStyle} />;
}

export default function Confetti({ show, onComplete }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (show) {
      setPieces(Array.from({ length: 80 }, (_, i) => i));
      const timer = setTimeout(() => {
        setPieces([]);
        onComplete?.();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show || pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {pieces.map((i) => (
        <ConfettiPiece key={i} index={i} total={pieces.length} />
      ))}
    </div>
  );
}
