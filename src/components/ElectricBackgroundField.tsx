import React, { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulsePhase: number;
  pulseSpeed: number;
}

interface ElectricalPulse {
  fromIndex: number;
  toIndex: number;
  progress: number;
  speed: number;
}

interface ActiveLightningStrike {
  fromIndex: number;
  toIndex: number;
  path: { x: number; y: number }[];
  branches: { x: number; y: number }[][];
  life: number; // 1.0 down to 0
  maxLife: number;
  color: string;
}

export const ElectricBackgroundField: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = 0;
    let height = 0;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Create 42 continuously moving network particles
    const NODE_COUNT = 42;
    const MAX_DIST = 240;

    const nodes: Node[] = Array.from({ length: NODE_COUNT }, () => ({
      x: Math.random() * (window.innerWidth || 1200),
      y: Math.random() * (window.innerHeight || 800),
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      radius: 2.2 + Math.random() * 2.2,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.03 + Math.random() * 0.04,
    }));

    // Array of travelling electrical voltage pulses and inter-particle lightning bolts
    const pulses: ElectricalPulse[] = [];
    const activeStrikes: ActiveLightningStrike[] = [];

    let frameCount = 0;

    // Helper: generate jagged lightning segments between two particles
    const generateLightningPath = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      displacement: number = 20,
      minSegmentLength: number = 12
    ): { x: number; y: number }[] => {
      const points: { x: number; y: number }[] = [{ x: x1, y: y1 }];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const distance = Math.hypot(dx, dy);

      if (distance === 0) return points;

      const segments = Math.max(3, Math.floor(distance / minSegmentLength));

      const nx = -dy / distance; // Normal vector
      const ny = dx / distance;

      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const baseX = x1 + dx * t;
        const baseY = y1 + dy * t;

        // Envelope: maximum jitter in the middle of the lightning bolt
        const envelope = Math.sin(t * Math.PI);
        const offset = (Math.random() - 0.5) * displacement * envelope * 2.2;

        points.push({
          x: baseX + nx * offset,
          y: baseY + ny * offset,
        });
      }

      points.push({ x: x2, y: y2 });
      return points;
    };

    // Helper: generate a branch fork off a main lightning node
    const generateBranch = (
      startX: number,
      startY: number,
      angle: number,
      length: number
    ): { x: number; y: number }[] => {
      const targetX = startX + Math.cos(angle) * length;
      const targetY = startY + Math.sin(angle) * length;
      return generateLightningPath(startX, startY, targetX, targetY, 12, 10);
    };

    const render = () => {
      frameCount++;
      ctx.clearRect(0, 0, width, height);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      if (w <= 0 || h <= 0) return;

      // 1. Update and wander network particles continuously
      nodes.forEach((node) => {
        // Continuous smooth Brownian drift
        node.vx += (Math.random() - 0.5) * 0.08;
        node.vy += (Math.random() - 0.5) * 0.08;

        // Velocity bounds
        const speed = Math.hypot(node.vx, node.vy);
        const minSpeed = 0.5;
        const maxSpeed = 1.6;
        if (speed < minSpeed && speed > 0) {
          node.vx = (node.vx / speed) * minSpeed;
          node.vy = (node.vy / speed) * minSpeed;
        } else if (speed > maxSpeed) {
          node.vx = (node.vx / speed) * maxSpeed;
          node.vy = (node.vy / speed) * maxSpeed;
        }

        // Update position
        node.x += node.vx;
        node.y += node.vy;

        // Wrap around canvas edges smoothly
        if (node.x < -30) node.x = w + 30;
        if (node.x > w + 30) node.x = -30;
        if (node.y < -30) node.y = h + 30;
        if (node.y > h + 30) node.y = -30;

        node.pulsePhase += node.pulseSpeed;
      });

      // 2. Find and draw active inter-particle connections
      const activeConnections: { i: number; j: number; dist: number }[] = [];

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i];
          const n2 = nodes[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.hypot(dx, dy);

          if (dist < MAX_DIST) {
            activeConnections.push({ i, j, dist });

            const alpha = (1 - dist / MAX_DIST) * 0.35; // Enhanced visibility

            ctx.beginPath();
            if (Math.random() < 0.035) {
              // High-visibility micro-lightning discharge between particles
              const path = generateLightningPath(n1.x, n1.y, n2.x, n2.y, 10, 10);
              ctx.strokeStyle = `rgba(255, 222, 66, ${Math.min(alpha * 3, 0.95)})`;
              ctx.lineWidth = 1.6;
              ctx.moveTo(path[0].x, path[0].y);
              for (let k = 1; k < path.length; k++) {
                ctx.lineTo(path[k].x, path[k].y);
              }
            } else {
              // Vibrant electric field line
              ctx.strokeStyle = `rgba(255, 222, 66, ${alpha})`;
              ctx.lineWidth = 1.1;

              const midX = (n1.x + n2.x) / 2 + Math.sin(frameCount * 0.04 + i) * 4;
              const midY = (n1.y + n2.y) / 2 + Math.cos(frameCount * 0.04 + j) * 4;

              ctx.moveTo(n1.x, n1.y);
              ctx.quadraticCurveTo(midX, midY, n2.x, n2.y);
            }
            ctx.stroke();
          }
        }
      }

      // 3. Continuous inter-particle High-Voltage Lightning Bolts
      if (activeConnections.length > 0 && Math.random() < 0.12 && activeStrikes.length < 5) {
        const conn = activeConnections[Math.floor(Math.random() * activeConnections.length)];
        const n1 = nodes[conn.i];
        const n2 = nodes[conn.j];

        const mainPath = generateLightningPath(n1.x, n1.y, n2.x, n2.y, 24, 10);
        const branches: { x: number; y: number }[][] = [];

        // Add 1-2 branch forks off midpoints
        if (mainPath.length > 3 && Math.random() < 0.8) {
          const midIdx = Math.floor(mainPath.length / 2);
          const pt = mainPath[midIdx];
          const mainAngle = Math.atan2(n2.y - n1.y, n2.x - n1.x);
          const branchAngle = mainAngle + (Math.random() - 0.5) * 1.3;
          branches.push(generateBranch(pt.x, pt.y, branchAngle, 30 + Math.random() * 35));
        }

        activeStrikes.push({
          fromIndex: conn.i,
          toIndex: conn.j,
          path: mainPath,
          branches,
          life: 1.0,
          maxLife: 8 + Math.floor(Math.random() * 8),
          color: Math.random() > 0.25 ? '#FFDE42' : '#FFFFFF',
        });
      }

      // 4. Render Active Inter-Particle Lightning Strikes
      for (let sIdx = activeStrikes.length - 1; sIdx >= 0; sIdx--) {
        const strike = activeStrikes[sIdx];
        strike.life -= 1 / strike.maxLife;

        if (strike.life <= 0) {
          activeStrikes.splice(sIdx, 1);
          continue;
        }

        const alpha = Math.max(0, strike.life);

        // Outer Soft Glow Line
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255, 222, 66, ${alpha * 0.65})`;
        ctx.lineWidth = 5;
        ctx.moveTo(strike.path[0].x, strike.path[0].y);
        for (let k = 1; k < strike.path.length; k++) {
          ctx.lineTo(strike.path[k].x, strike.path[k].y);
        }
        ctx.stroke();

        // Sharp Bright Core Bolt
        ctx.beginPath();
        ctx.strokeStyle = strike.color === '#FFFFFF' ? `rgba(255, 255, 255, ${alpha * 0.95})` : `rgba(255, 222, 66, ${alpha * 0.95})`;
        ctx.lineWidth = 2.0;
        ctx.moveTo(strike.path[0].x, strike.path[0].y);
        for (let k = 1; k < strike.path.length; k++) {
          ctx.lineTo(strike.path[k].x, strike.path[k].y);
        }
        ctx.stroke();

        // Branches
        strike.branches.forEach((b) => {
          if (b.length < 2) return;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 222, 66, ${alpha * 0.7})`;
          ctx.lineWidth = 1.2;
          ctx.moveTo(b[0].x, b[0].y);
          for (let k = 1; k < b.length; k++) {
            ctx.lineTo(b[k].x, b[k].y);
          }
          ctx.stroke();
        });
      }

      // 5. Spawn & Render Travelling Electrical Voltage Pulses
      if (activeConnections.length > 0 && Math.random() < 0.15 && pulses.length < 18) {
        const conn = activeConnections[Math.floor(Math.random() * activeConnections.length)];
        pulses.push({
          fromIndex: conn.i,
          toIndex: conn.j,
          progress: 0,
          speed: 0.025 + Math.random() * 0.035,
        });
      }

      for (let pIdx = pulses.length - 1; pIdx >= 0; pIdx--) {
        const p = pulses[pIdx];
        p.progress += p.speed;

        if (p.progress >= 1) {
          pulses.splice(pIdx, 1);
          continue;
        }

        const n1 = nodes[p.fromIndex];
        const n2 = nodes[p.toIndex];
        if (!n1 || !n2) continue;

        const px = n1.x + (n2.x - n1.x) * p.progress;
        const py = n1.y + (n2.y - n1.y) * p.progress;

        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFDE42';
        ctx.shadowColor = '#FFDE42';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 6. Render Particle Terminals & Pulsing Yellow Auras
      nodes.forEach((node) => {
        const pulseOpacity = 0.4 + Math.sin(node.pulsePhase) * 0.3;

        // Outer glow aura
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 222, 66, ${pulseOpacity * 0.35})`;
        ctx.fill();

        // Core terminal particle
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = `#1B0C0C`;
        ctx.strokeStyle = `rgba(255, 222, 66, ${pulseOpacity * 1.5})`;
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-95">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
