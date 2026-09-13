import { useEffect, useRef } from "react";

export default function TechBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouse = { x: -1000, y: -1000, targetX: -1000, targetY: -1000 };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);

    // ── 1. Cyber Particles ───────────────────────────────────────────
    const PARTICLE_COUNT = 65;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      baseRadius: Math.random() * 1.8 + 0.8,
      alpha: Math.random() * 0.6 + 0.25,
      color: Math.random() > 0.5 ? "#38bdf8" : Math.random() > 0.5 ? "#818cf8" : "#06b6d4",
      pulseSpeed: Math.random() * 0.03 + 0.01,
      pulsePhase: Math.random() * Math.PI * 2,
    }));

    // ── 2. Traveling Photonic Laser Data Packets ──────────────────────
    const GRID_SIZE = 55;
    const PULSE_COUNT = 14;
    const laserPulses = Array.from({ length: PULSE_COUNT }, () => {
      const isHorizontal = Math.random() > 0.5;
      const speed = (Math.random() * 2.5 + 2.0) * (Math.random() > 0.5 ? 1 : -1);
      return {
        isHorizontal,
        track: Math.floor(Math.random() * (isHorizontal ? height : width) / GRID_SIZE) * GRID_SIZE,
        pos: Math.random() * (isHorizontal ? width : height),
        speed,
        length: Math.random() * 70 + 40,
        color: Math.random() > 0.4 ? "#06b6d4" : "#a855f7",
        width: Math.random() * 1.5 + 1.2,
      };
    });

    // ── 3. Expanding Shockwaves ──────────────────────────────────────
    const shockwaves = [];
    const triggerShockwave = (x, y) => {
      shockwaves.push({
        x,
        y,
        radius: 2,
        maxRadius: Math.random() * 70 + 60,
        alpha: 0.8,
        color: Math.random() > 0.5 ? "#38bdf8" : "#8b5cf6",
      });
    };

    // Auto-trigger periodic ambient shockwaves from nodes
    let lastShockwaveTime = 0;

    // ── 4. Interactive Click Shockwave ────────────────────────────────
    const handleClick = (e) => {
      triggerShockwave(e.clientX, e.clientY);
    };
    window.addEventListener("click", handleClick, { passive: true });

    // ── Render Loop ──────────────────────────────────────────────────
    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // Periodically trigger a pulse from a random particle
      if (frame - lastShockwaveTime > 140) {
        lastShockwaveTime = frame;
        const p = particles[Math.floor(Math.random() * particles.length)];
        triggerShockwave(p.x, p.y);
      }

      // ── Draw Traveling Photonic Grid Laser Packets ────────────────
      for (let i = 0; i < laserPulses.length; i++) {
        const pulse = laserPulses[i];
        pulse.pos += pulse.speed;

        const maxPos = pulse.isHorizontal ? width : height;
        if (pulse.speed > 0 && pulse.pos > maxPos + pulse.length) {
          pulse.pos = -pulse.length;
          pulse.track = Math.floor(Math.random() * (pulse.isHorizontal ? height : width) / GRID_SIZE) * GRID_SIZE;
        } else if (pulse.speed < 0 && pulse.pos < -pulse.length) {
          pulse.pos = maxPos + pulse.length;
          pulse.track = Math.floor(Math.random() * (pulse.isHorizontal ? height : width) / GRID_SIZE) * GRID_SIZE;
        }

        ctx.save();
        const grad = pulse.isHorizontal
          ? ctx.createLinearGradient(pulse.pos - pulse.length, pulse.track, pulse.pos, pulse.track)
          : ctx.createLinearGradient(pulse.track, pulse.pos - pulse.length, pulse.track, pulse.pos);

        if (pulse.speed > 0) {
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.7, pulse.color + "99");
          grad.addColorStop(1, "#ffffff");
        } else {
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.3, pulse.color + "99");
          grad.addColorStop(1, "rgba(0,0,0,0)");
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = pulse.width;
        ctx.shadowBlur = 12;
        ctx.shadowColor = pulse.color;

        ctx.beginPath();
        if (pulse.isHorizontal) {
          ctx.moveTo(pulse.pos - (pulse.speed > 0 ? pulse.length : -pulse.length), pulse.track);
          ctx.lineTo(pulse.pos, pulse.track);
        } else {
          ctx.moveTo(pulse.track, pulse.pos - (pulse.speed > 0 ? pulse.length : -pulse.length));
          ctx.lineTo(pulse.track, pulse.pos);
        }
        ctx.stroke();

        // Glowing bright head dot
        ctx.beginPath();
        const headX = pulse.isHorizontal ? pulse.pos : pulse.track;
        const headY = pulse.isHorizontal ? pulse.track : pulse.pos;
        ctx.arc(headX, headY, pulse.width * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 14;
        ctx.shadowColor = "#ffffff";
        ctx.fill();
        ctx.restore();
      }

      // ── Draw Expanding Shockwaves ──────────────────────────────────
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 1.6;
        sw.alpha *= 0.96;

        if (sw.radius >= sw.maxRadius || sw.alpha <= 0.02) {
          shockwaves.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha * 0.7;
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = 10;
        ctx.shadowColor = sw.color;
        ctx.stroke();
        ctx.restore();
      }

      // ── Update and Draw Cyber Constellation Particles ──────────────
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        // Wrap edges smoothly
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Subtle cursor magnetic reaction
        const mdx = mouse.x - p.x;
        const mdy = mouse.y - p.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < 170) {
          const force = (1 - mdist / 170) * 1.8;
          p.x -= (mdx / mdist) * force;
          p.y -= (mdy / mdist) * force;
        }

        // Breathing particle radius
        p.pulsePhase += p.pulseSpeed;
        const currentRadius = p.baseRadius + Math.sin(p.pulsePhase) * 0.5;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
      }

      // Connect nearby particles with glowing laser data threads
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 125) {
            const alpha = (1 - dist / 125) * 0.22;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = "#38bdf8";
            ctx.globalAlpha = alpha;
            ctx.shadowBlur = 4;
            ctx.shadowColor = "#38bdf8";
            ctx.stroke();
          }
        }
      }

      // Mouse connection threads
      if (mouse.x > 0 && mouse.y > 0) {
        for (let i = 0; i < particles.length; i++) {
          const dx = mouse.x - particles[i].x;
          const dy = mouse.y - particles[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            const alpha = (1 - dist / 150) * 0.35;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(particles[i].x, particles[i].y);
            ctx.strokeStyle = "#a855f7";
            ctx.globalAlpha = alpha;
            ctx.shadowBlur = 8;
            ctx.shadowColor = "#a855f7";
            ctx.stroke();
          }
        }
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
      {/* ── Deep Cyber Vignette / Radial Glow ── */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#030712]/50 to-[#030712]" />

      {/* ── Ambient Futuristic Aurora Nebulas ── */}
      <div className="absolute top-1/4 left-1/4 w-[650px] h-[650px] rounded-full bg-cyan-500/10 blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
      <div className="absolute bottom-1/3 right-1/4 w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[130px] animate-pulse" style={{ animationDuration: "10s" }} />
      <div className="absolute top-2/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-purple-500/08 blur-[120px]" />

      {/* ── Futuristic Tech Grid ── */}
      <div className="absolute inset-0 tech-grid opacity-35" />

      {/* ── 3D Cyber Horizon Perspective Mesh (at bottom) ── */}
      <div className="cyber-horizon" />

      {/* ── Moving Scanline Beam ── */}
      <div className="tech-scanline" />

      {/* ── Dynamic HTML5 Canvas (Particles + Laser Packets + Shockwaves) ── */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
