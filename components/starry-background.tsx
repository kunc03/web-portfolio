'use client';

import React, { useEffect, useRef, useState } from 'react';
import Bird from './bird';

interface Star {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  hue: number;
  twinkleSpeed: number;
}

interface BirdData {
  id: string;
  startX: number;
  startY: number;
  speedX: number;
  size: number;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speedX: number;
  opacity: number;
  minOffsetX: number;
  maxOffsetX: number;
  minOffsetY: number;
  maxOffsetY: number;
  puffs: { offsetX: number; offsetY: number; rx: number; ry: number }[];
}

interface ShootingStar {
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  opacity: number;
  trailLength: number;
}

const DualSkyBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDark, setIsDark] = useState(true);
  const isDarkRef = useRef(true);
  const [birds, setBirds] = useState<BirdData[]>([]);
  const birdsCountRef = useRef(0);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    birdsCountRef.current = birds.length;
  }, [birds.length]);

  useEffect(() => {
    redrawRef.current?.();
  }, [isDark]);

  useEffect(() => {
    const checkTheme = () => {
      const dark = document.documentElement.classList.contains('dark');
      isDarkRef.current = dark;
      setIsDark(dark);
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stars: Star[] = [];
    let clouds: Cloud[] = [];
    let shootingStars: ShootingStar[] = [];
    let animationFrameId = 0;
    let scrollY = window.scrollY;
    let isTabVisible = !document.hidden;
    let initialized = false;
    let prevWidth = 0;
    let prevHeight = 0;
    let lastTimestamp: number | null = null;

    const initialDark = document.documentElement.classList.contains('dark');
    isDarkRef.current = initialDark;
    let nightFactor = initialDark ? 1 : 0;
    let dayFactor = initialDark ? 0 : 1;

    const spawnShootingStar = () => {
      const startX = Math.random() * canvas.width * 1.5;
      const startY = Math.random() * canvas.height * 0.5;
      const size = Math.random() * 2 + 1;
      shootingStars.push({
        x: startX,
        y: startY,
        size,
        speed: Math.random() * 10 + 10 + size * 2,
        angle: Math.PI * 0.75 + (Math.random() - 0.5) * 0.2,
        opacity: 1,
        trailLength: (Math.random() * 100 + 100) * (size / 2),
      });
    };

    const spawnBird = () => {
      if (birdsCountRef.current >= 3) return;
      const goesRight = Math.random() > 0.5;
      const size = Math.random() * 28 + 25;
      const newBird: BirdData = {
        id: Math.random().toString(36).slice(2, 11),
        startX: goesRight ? -100 : window.innerWidth + 100,
        startY: Math.random() * (window.innerHeight * 0.4) + 50,
        speedX: goesRight ? Math.random() * 3 + 4 : -(Math.random() * 3 + 4),
        size,
      };
      setBirds((prev) => (prev.length >= 3 ? prev : [...prev, newBird]));
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const initElements = () => {
      stars = [];
      const starCount = Math.min(160, Math.max(40, Math.floor((canvas.width * canvas.height) / 10000)));
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.8 + 0.5,
          speedX: (Math.random() - 0.5) * 0.08,
          speedY: (Math.random() - 0.5) * 0.08,
          opacity: Math.random() * 0.7 + 0.3,
          hue: Math.random() * 360,
          twinkleSpeed: Math.random() * 0.015 + 0.008,
        });
      }

      clouds = [];
      const cloudCount = 6;
      for (let i = 0; i < cloudCount; i++) {
        const w = Math.random() * 180 + 140;
        const h = Math.random() * 90 + 45;
        const puffs = [];
        const puffCount = 9;
        let minOffsetX = Infinity;
        let maxOffsetX = -Infinity;
        let minOffsetY = Infinity;
        let maxOffsetY = -Infinity;

        for (let j = 0; j < puffCount; j++) {
          const offsetX = j * (w / puffCount) + (Math.random() * 16 - 8);
          const offsetY = Math.random() * (h * 0.4) - h * 0.2;
          const rx = (Math.random() * 0.3 + 0.45) * (w / 3);
          const ry = (Math.random() * 0.2 + 0.3) * h;

          puffs.push({ offsetX, offsetY, rx, ry });
          minOffsetX = Math.min(minOffsetX, offsetX - rx * 1.15);
          maxOffsetX = Math.max(maxOffsetX, offsetX + rx * 1.15);
          minOffsetY = Math.min(minOffsetY, offsetY - ry * 1.15);
          maxOffsetY = Math.max(maxOffsetY, offsetY + ry * 1.15);
        }

        clouds.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          width: w,
          height: h,
          speedX: Math.random() * 0.14 + 0.05,
          opacity: Math.random() * 0.35 + 0.2,
          minOffsetX,
          maxOffsetX,
          minOffsetY,
          maxOffsetY,
          puffs,
        });
      }
    };

    const drawCloud = (cloud: Cloud, scrollOffset: number) => {
      const cloudOpacity = cloud.opacity * dayFactor;
      if (cloudOpacity < 0.01) return;

      const parallaxOffset = scrollOffset * (cloud.width * 0.001);
      const spanY = canvas.height + cloud.maxOffsetY - cloud.minOffsetY;
      let drawY = (cloud.y - parallaxOffset + cloud.maxOffsetY) % spanY;
      if (drawY < 0) drawY += spanY;
      drawY -= cloud.maxOffsetY;

      // Soft outer halo + bright inner cloud core without expensive shadowBlur
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${cloudOpacity * 0.35})`;
      for (const puff of cloud.puffs) {
        ctx.moveTo(cloud.x + puff.offsetX + puff.rx * 1.15, drawY + puff.offsetY);
        ctx.ellipse(cloud.x + puff.offsetX, drawY + puff.offsetY, puff.rx * 1.15, puff.ry * 1.15, 0, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${cloudOpacity})`;
      for (const puff of cloud.puffs) {
        ctx.moveTo(cloud.x + puff.offsetX + puff.rx, drawY + puff.offsetY);
        ctx.ellipse(cloud.x + puff.offsetX, drawY + puff.offsetY, puff.rx, puff.ry, 0, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const renderFrame = (timestamp: number, advance = true) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let dt = 0;
      if (advance && !prefersReducedMotion) {
        dt = lastTimestamp === null ? 1 : Math.min(Math.max((timestamp - lastTimestamp) / (1000 / 60), 0), 3);
        lastTimestamp = timestamp;
      }

      const targetNight = isDarkRef.current ? 1 : 0;
      const targetDay = isDarkRef.current ? 0 : 1;
      if (prefersReducedMotion) {
        nightFactor = targetNight;
        dayFactor = targetDay;
      } else if (dt > 0) {
        const themeStep = Math.min(1, 0.08 * dt);
        nightFactor += (targetNight - nightFactor) * themeStep;
        dayFactor += (targetDay - dayFactor) * themeStep;
      }

      if (nightFactor > 0.01) {
        const nightGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        nightGradient.addColorStop(0, '#0a0a1a');
        nightGradient.addColorStop(1, '#020205');
        ctx.globalAlpha = nightFactor;
        ctx.fillStyle = nightGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      if (dayFactor > 0.01) {
        const dayGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        dayGradient.addColorStop(0, '#87CEEB');
        dayGradient.addColorStop(1, '#E0F7FA');
        ctx.globalAlpha = dayFactor;
        ctx.fillStyle = dayGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.globalAlpha = 1;

      if (nightFactor > 0.01) {
        for (const star of stars) {
          const parallaxOffset = scrollY * (star.size * 0.15);
          let drawY = (star.y - parallaxOffset) % canvas.height;
          if (drawY < 0) drawY += canvas.height;

          const currentOpacity =
            star.opacity *
            nightFactor *
            (prefersReducedMotion ? 0.85 : 0.6 + Math.sin(timestamp * star.twinkleSpeed * 0.1) * 0.4);
          const currentHue = (star.hue + (prefersReducedMotion ? 0 : timestamp * 0.03)) % 360;

          ctx.beginPath();
          ctx.arc(star.x, drawY, star.size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${currentHue}, 80%, 90%, ${currentOpacity})`;
          ctx.fill();

          if (!prefersReducedMotion && dt > 0) {
            star.x += star.speedX * dt;
            star.y += star.speedY * dt;
            if (star.x < 0) star.x = canvas.width;
            if (star.x > canvas.width) star.x = 0;
            if (star.y < 0) star.y = canvas.height;
            if (star.y > canvas.height) star.y = 0;
          }
        }

        if (!prefersReducedMotion && dt > 0 && nightFactor > 0.8) {
          if (Math.random() < 0.004 * dt) spawnShootingStar();
          for (let index = shootingStars.length - 1; index >= 0; index--) {
            const ss = shootingStars[index]!;
            const endX = ss.x - Math.cos(ss.angle) * ss.trailLength;
            const endY = ss.y - Math.sin(ss.angle) * ss.trailLength;

            const grad = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${ss.opacity * nightFactor})`);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

            ctx.beginPath();
            ctx.strokeStyle = grad;
            ctx.lineWidth = ss.size;
            ctx.lineCap = 'round';
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(endX, endY);
            ctx.stroke();

            ss.x += Math.cos(ss.angle) * ss.speed * dt;
            ss.y += Math.sin(ss.angle) * ss.speed * dt;
            ss.opacity -= 0.015 * dt;

            if (ss.opacity <= 0 || ss.x < -200 || ss.y > canvas.height + 200) {
              shootingStars.splice(index, 1);
            }
          }
        }
      }

      if (dayFactor > 0.01) {
        for (const cloud of clouds) {
          drawCloud(cloud, scrollY);
          if (!prefersReducedMotion && dt > 0) {
            cloud.x += cloud.speedX * dt;
            if (cloud.x + cloud.minOffsetX > canvas.width) {
              cloud.x = -cloud.maxOffsetX - 10;
            }
          }
        }

        if (advance && !prefersReducedMotion && dt > 0 && dayFactor > 0.5 && Math.random() < 0.0025 * dt) {
          spawnBird();
        }
      }
    };

    const resizeCanvas = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      canvas.width = nextWidth;
      canvas.height = nextHeight;

      if (!initialized) {
        initElements();
        initialized = true;
      } else if (prevWidth > 0 && prevHeight > 0) {
        const scaleX = nextWidth / prevWidth;
        const scaleY = nextHeight / prevHeight;
        for (const star of stars) {
          star.x *= scaleX;
          star.y *= scaleY;
        }
      }

      prevWidth = nextWidth;
      prevHeight = nextHeight;
      renderFrame(performance.now(), false);
    };

    const tick = (timestamp: number) => {
      if (isTabVisible) {
        renderFrame(timestamp, true);
      }
      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        lastTimestamp = null;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(tick);
    } else {
      redrawRef.current = () => renderFrame(performance.now(), false);
    }

    return () => {
      redrawRef.current = null;
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 -z-20 w-full h-full pointer-events-none transition-opacity duration-1000"
        style={{ backgroundColor: isDark ? '#020205' : '#E0F7FA' }}
      />
      {birds.map((bird) => (
        <Bird
          key={bird.id}
          {...bird}
          isDark={isDark}
          onComplete={(id) => setBirds((prev) => prev.filter((b) => b.id !== id))}
        />
      ))}
    </>
  );
};

export default DualSkyBackground;
