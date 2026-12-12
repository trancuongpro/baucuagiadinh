import React, { useEffect, useRef } from 'react';

interface Leaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  width: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
  color: string;
}

const LEAF_COLORS = [
  '#4A7C3A',
  '#5D9146',
  '#3A6B35',
  '#739E4D',
  '#89A852',
];

export const BambooLeaves: React.FC<{ count?: number }> = ({ count = 24 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const makeLeaf = (randomY: boolean): Leaf => ({
      x: Math.random() * (width + 180) - 60,
      y: randomY ? Math.random() * height : -30 - Math.random() * 80,
      vx: -0.35 - Math.random() * 0.55,
      vy: 0.55 + Math.random() * 0.85,
      length: 14 + Math.random() * 14,
      width: 3.5 + Math.random() * 3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.028,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      opacity: 0.35 + Math.random() * 0.45,
      color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
    });

    const leaves: Leaf[] = Array.from({ length: count }, () => makeLeaf(true));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;

    const drawLeaf = (leaf: Leaf) => {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.angle);
      ctx.globalAlpha = leaf.opacity;

      // Traditional Đông Hồ slender bamboo leaf silhouette with center vein
      ctx.beginPath();
      ctx.moveTo(-leaf.length * 0.5, 0);
      ctx.quadraticCurveTo(0, -leaf.width, leaf.length * 0.5, 0);
      ctx.quadraticCurveTo(0, leaf.width, -leaf.length * 0.5, 0);
      ctx.fillStyle = leaf.color;
      ctx.fill();

      ctx.strokeStyle = '#233B1E';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-leaf.length * 0.42, 0);
      ctx.lineTo(leaf.length * 0.42, 0);
      ctx.strokeStyle = 'rgba(246, 236, 214, 0.45)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const leaf of leaves) {
        if (!prefersReduced) {
          leaf.swayPhase += leaf.swaySpeed;
          leaf.x += leaf.vx + Math.sin(leaf.swayPhase) * 0.45;
          leaf.y += leaf.vy;
          leaf.angle += leaf.spin + Math.cos(leaf.swayPhase) * 0.012;

          if (leaf.y > height + 30 || leaf.x < -80) {
            Object.assign(leaf, makeLeaf(false));
          }
        }
        drawLeaf(leaf);
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-10"
    />
  );
};
