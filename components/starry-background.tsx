'use client';

import React, { useEffect, useRef, useState } from 'react';
import Bird from './bird';
import { useSeasonInfo } from '@/context/season-context';
import {
  computeCloudPalette,
  createVolumetricCloudCache,
  ensureVolumetricCloudSprites,
  type VolumetricCloudCache,
} from '@/lib/cloud-sprites';
import { getWibHourFloat, SEASON_VISUALS, type RgbTuple, type SeasonKey } from '@/lib/season-presets';
import { resolveWeatherSkyTarget, type LiveWeatherData } from '@/lib/season-weather';
import {
  computeMoonPosition,
  createClouds,
  createFireflies,
  createFooterGrassBlades,
  createFooterMotes,
  createFooterWindGusts,
  createInitialSkyState,
  createRainDrops,
  createStars,
  lerp,
  mixRgb,
  rgbCss,
  stepSkyState,
  type CloudEntity,
  type FireflyParticle,
  type FooterGrassBlade,
  type FooterMote,
  type FooterWindGust,
  type RainDrop,
  type RainRipple,
  type RainSplash,
  type ShootingStar,
  type StarParticle,
} from '@/lib/sky-renderer';

interface BirdData {
  id: string;
  startX: number;
  startY: number;
  speedX: number;
  size: number;
}

function createCrescentMoonSprite(): HTMLCanvasElement {
  const size = 96;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const cctx = c.getContext('2d');
  if (!cctx) return c;

  const cx = size / 2;
  const cy = size / 2;
  const r = 18;

  cctx.save();
  cctx.fillStyle = 'rgba(241, 247, 255, 0.96)';
  cctx.shadowColor = 'rgba(224, 242, 254, 0.55)';
  cctx.shadowBlur = 10;
  cctx.beginPath();
  cctx.arc(cx, cy, r, 0, Math.PI * 2);
  cctx.fill();
  cctx.restore();

  // Carve smooth shadow phase to create an unmistakable serene crescent moon
  cctx.globalCompositeOperation = 'destination-out';
  cctx.beginPath();
  cctx.arc(cx + r * 0.48, cy - r * 0.22, r * 0.88, 0, Math.PI * 2);
  cctx.fill();

  return c;
}

const DualSkyBackground: React.FC = () => {
  const { season, liveWeather } = useSeasonInfo();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDark, setIsDark] = useState(true);
  const isDarkRef = useRef(true);
  const seasonRef = useRef<SeasonKey>(season);
  const liveWeatherRef = useRef<LiveWeatherData | null>(liveWeather ?? null);
  const [birds, setBirds] = useState<BirdData[]>([]);
  const birdsCountRef = useRef(0);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    seasonRef.current = season;
    liveWeatherRef.current = liveWeather ?? null;
    redrawRef.current?.();
  }, [season, liveWeather]);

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
    let stars: StarParticle[] = [];
    let clouds: CloudEntity[] = [];
    let cloudCache: VolumetricCloudCache | null = null;
    let moonSprite: HTMLCanvasElement | null = null;
    let shootingStars: ShootingStar[] = [];
    let rainDrops: RainDrop[] = [];
    let rainRipples: RainRipple[] = [];
    let rainSplashes: RainSplash[] = [];
    let fireflies: FireflyParticle[] = [];
    let footerGrass: FooterGrassBlade[] = [];
    let footerMotes: FooterMote[] = [];
    let footerWindGusts: FooterWindGust[] = [];

    let animationFrameId = 0;
    let scrollY = window.scrollY;
    let isTabVisible = !document.hidden;
    let initialized = false;
    let prevWidth = 0;
    let prevHeight = 0;
    let lastTimestamp: number | null = null;
    let cloudFlash = 0;
    let flashNormX = 0.5;
    let flashNormY = 0.18;
    let pinwheelAngle = 0;
    const initialPreset = SEASON_VISUALS[seasonRef.current];
    const initialWeatherTarget = resolveWeatherSkyTarget(initialPreset, seasonRef.current, liveWeatherRef.current);
    let footerEl: HTMLElement | null = null;
    let contactEl: HTMLElement | null = null;
    let waterFillRatio = initialWeatherTarget.rainIntensity > 0.35 ? 0.78 : 0;

    const initialDark = document.documentElement.classList.contains('dark');
    isDarkRef.current = initialDark;
    let nightFactor = initialDark ? 1 : 0;
    let dayFactor = initialDark ? 0 : 1;

    const skyState = createInitialSkyState(initialPreset, initialWeatherTarget);

    const spawnShootingStar = () => {
      const startX = Math.random() * canvas.width * 1.4;
      const startY = Math.random() * canvas.height * 0.34;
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
      const initialClouds = resolveWeatherSkyTarget(
        SEASON_VISUALS[seasonRef.current],
        seasonRef.current,
        liveWeatherRef.current
      ).cloudCount;
      if (!cloudCache) {
        cloudCache = createVolumetricCloudCache();
      }
      if (!moonSprite) {
        moonSprite = createCrescentMoonSprite();
      }
      stars = createStars(canvas.width, canvas.height);
      clouds = createClouds(canvas.width, canvas.height, 9, initialClouds);
      rainDrops = createRainDrops(canvas.width, canvas.height);
      rainRipples = [];
      rainSplashes = [];
      fireflies = createFireflies(canvas.width);
      footerGrass = createFooterGrassBlades(canvas.width);
      footerMotes = createFooterMotes();
      footerWindGusts = createFooterWindGusts(canvas.width);
    };

    const drawUnifiedCloud = (
      cloud: CloudEntity,
      scrollOffset: number,
      sprites: HTMLCanvasElement[],
      horizonCeilingY: number
    ) => {
      if (cloud.visibility < 0.01) return;
      const sprite = sprites[cloud.variant % Math.max(1, sprites.length)];
      if (!sprite) return;

      const parallaxOffset = scrollOffset * (0.016 + cloud.depth * 0.036);
      const skySpanY = Math.max(260, canvas.height * 0.54);
      let drawY = (cloud.y - parallaxOffset) % skySpanY;
      if (drawY < 0) drawY += skySpanY;
      drawY -= cloud.height * 0.14;

      // Atmospheric perspective: dissolve lower clouds cleanly before horizon / footer ground
      const cloudBottom = drawY + cloud.height;
      const fadeStart = horizonCeilingY - 96;
      const fadeEnd = horizonCeilingY + 12;
      const horizonFade =
        cloudBottom <= fadeStart
          ? 1
          : cloudBottom >= fadeEnd
            ? 0
            : Math.max(0, 1 - (cloudBottom - fadeStart) / (fadeEnd - fadeStart));
      if (horizonFade < 0.01) return;

      const dayScale = skyState.dayCloudOpacityScale * 1.02;
      const nightScale = skyState.nightCloudOpacityScale * 0.82;
      const opacityScale = lerp(dayScale, nightScale, nightFactor);
      const cloudOpacity = Math.min(0.92, cloud.opacity * opacityScale * cloud.visibility * horizonFade);
      if (cloudOpacity < 0.01) return;

      const centerX = cloud.x + cloud.width * 0.5;
      const centerY = drawY + cloud.height * 0.5;

      ctx.save();
      ctx.translate(centerX, centerY);
      if (cloud.flipX) ctx.scale(-1, 1);

      ctx.globalAlpha = cloudOpacity;
      ctx.drawImage(sprite, -cloud.width * 0.5, -cloud.height * 0.5, cloud.width, cloud.height);

      // Soft internal volumetric glow during distant rainy lightning flash
      if (cloudFlash > 0.01 && cloudCache) {
        const fx = flashNormX * canvas.width;
        const fy = flashNormY * canvas.height;
        const maxDist = Math.max(canvas.width, canvas.height) * 0.65;
        const dx = centerX - fx;
        const dy = centerY - fy;
        const distFactor = Math.max(0, 1 - Math.hypot(dx, dy) / maxDist);
        const localFlash = cloudFlash * (0.25 + 0.75 * distFactor * distFactor) * cloud.visibility;

        if (localFlash > 0.005) {
          const archetype = cloudCache.archetypes[cloud.variant % cloudCache.archetypes.length];
          if (archetype) {
            ctx.globalAlpha = Math.min(0.16, localFlash * 0.085);
            ctx.drawImage(archetype.bodyMask, -cloud.width * 0.5, -cloud.height * 0.5, cloud.width, cloud.height);
            ctx.globalAlpha = Math.min(0.28, localFlash * 0.2);
            ctx.drawImage(archetype.rimMask, -cloud.width * 0.5, -cloud.height * 0.5, cloud.width, cloud.height);
          }
        }
      }

      ctx.restore();
    };

    const getFooterWaterGeometry = () => {
      if (!footerEl || !footerEl.isConnected) {
        footerEl = document.getElementById('site-footer');
      }
      if (!footerEl) {
        return {
          inView: false,
          bottomY: canvas.height + 120,
          surfaceY: canvas.height + 120,
          poolHeight: 0,
        };
      }
      const rect = footerEl.getBoundingClientRect();
      const maxPoolHeight = Math.min(48, Math.max(30, rect.height * 0.48));
      const poolHeight = maxPoolHeight * waterFillRatio;
      const surfaceY = rect.bottom - poolHeight;
      const inView = rect.bottom <= canvas.height + 36 && surfaceY < canvas.height + 24 && rect.bottom > 0;
      return {
        inView,
        bottomY: rect.bottom,
        surfaceY,
        poolHeight,
      };
    };

    const drawPooledWater = (
      timestamp: number,
      bottomY: number,
      surfaceY: number,
      poolHeight: number
    ) => {
      if (poolHeight < 0.8 || surfaceY >= canvas.height + 24 || bottomY <= 0) return;

      const phase = prefersReducedMotion ? 0 : timestamp * 0.0022;
      const stepX = 16;
      const ampScale = Math.min(1, poolHeight / 16);
      const getFrontWaveY = (x: number) =>
        surfaceY +
        (Math.sin(x * 0.018 - phase) * 1.7 + Math.cos(x * 0.008 + phase * 0.65) * 1.0) * ampScale;

      // Wet shoreline border slightly behind water crest so the puddle sits naturally against the ground
      const shoreRgb = mixRgb([118, 142, 168], [16, 30, 56], nightFactor);
      ctx.fillStyle = rgbCss(shoreRgb, lerp(0.24, 0.42, nightFactor));
      ctx.fillRect(0, surfaceY - 3, canvas.width, 6);

      // Back gentle wave layer
      const backColor = mixRgb([124, 174, 214], [38, 76, 126], nightFactor);
      const backAlpha = lerp(0.32, 0.34, nightFactor) + cloudFlash * 0.08;
      ctx.beginPath();
      ctx.moveTo(0, bottomY + 6);
      for (let x = 0; x <= canvas.width + stepX; x += stepX) {
        const clampedX = Math.min(x, canvas.width);
        const waveY = surfaceY - 1.5 + Math.sin(clampedX * 0.014 + phase * 0.85) * 2.2 * ampScale;
        ctx.lineTo(clampedX, waveY);
      }
      ctx.lineTo(canvas.width, bottomY + 6);
      ctx.closePath();
      ctx.fillStyle = rgbCss(backColor, Math.min(0.55, backAlpha));
      ctx.fill();

      // Cartoony floating origami paper boats bobbing & cruising along the puddle surface
      const activeBoats: Array<{
        x: number;
        y: number;
        tilt: number;
        scale: number;
        alpha: number;
      }> = [];

      if (poolHeight > 13) {
        const boatFade = Math.min(1, (poolHeight - 13) / 10);
        const boatScaleBase = canvas.width < 640 ? 0.84 : 1;
        const rainBounce = skyState.rainIntensity > 0.35 ? 1.15 : 0.85;

        const drawCartoonyPaperBoat = (
          bx: number,
          by: number,
          scale: number,
          tilt: number,
          alpha: number,
          variant: 'classic' | 'cream'
        ) => {
          if (alpha <= 0.02) return;

          const paperBright =
            variant === 'classic'
              ? mixRgb([255, 253, 249], [220, 232, 248], nightFactor)
              : mixRgb([254, 245, 219], [218, 210, 186], nightFactor);
          const paperShade =
            variant === 'classic'
              ? mixRgb([224, 236, 248], [164, 186, 216], nightFactor)
              : mixRgb([244, 224, 178], [174, 166, 144], nightFactor);
          const hullColor =
            variant === 'classic'
              ? mixRgb([241, 246, 252], [186, 206, 234], nightFactor)
              : mixRgb([252, 236, 198], [192, 184, 160], nightFactor);
          const stripeColor =
            variant === 'classic'
              ? mixRgb([56, 189, 248], [96, 165, 250], nightFactor)
              : mixRgb([251, 146, 60], [245, 158, 11], nightFactor);
          const outlineColor = mixRgb([51, 65, 85], [30, 41, 59], nightFactor);

          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(tilt);
          ctx.scale(scale, scale);
          ctx.globalAlpha = alpha;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';

          // Soft inverted reflection shimmer under the submerged keel
          ctx.beginPath();
          ctx.moveTo(-17, 2.5);
          ctx.quadraticCurveTo(0, 10, 17, 2.5);
          ctx.closePath();
          ctx.fillStyle = rgbCss(paperBright, lerp(0.18, 0.14, nightFactor));
          ctx.fill();

          // Back folded deck peak (gives true origami 3D silhouette)
          ctx.beginPath();
          ctx.moveTo(-10, -4.5);
          ctx.lineTo(0, -18.5);
          ctx.lineTo(10.5, -4.5);
          ctx.closePath();
          ctx.fillStyle = rgbCss(paperShade);
          ctx.fill();
          ctx.strokeStyle = rgbCss(outlineColor, 0.85);
          ctx.lineWidth = 1.25;
          ctx.stroke();

          // Left half of center origami sail (bright)
          ctx.beginPath();
          ctx.moveTo(-9.5, -4.2);
          ctx.lineTo(0, -23);
          ctx.lineTo(0, -2.5);
          ctx.closePath();
          ctx.fillStyle = rgbCss(paperBright);
          ctx.fill();

          // Right half of center origami sail (subtle fold shading)
          ctx.beginPath();
          ctx.moveTo(0, -23);
          ctx.lineTo(9.5, -4.2);
          ctx.lineTo(0, -2.5);
          ctx.closePath();
          ctx.fillStyle = rgbCss(paperShade);
          ctx.fill();

          // Sail crisp cartoon outline + center fold seam
          ctx.beginPath();
          ctx.moveTo(-9.5, -4.2);
          ctx.lineTo(0, -23);
          ctx.lineTo(9.5, -4.2);
          ctx.strokeStyle = rgbCss(outlineColor, 0.92);
          ctx.lineWidth = 1.45;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, -22.5);
          ctx.lineTo(0, -2.5);
          ctx.strokeStyle = rgbCss(outlineColor, 0.35);
          ctx.lineWidth = 1;
          ctx.stroke();

          // Playful tiny tip accent at sail apex
          ctx.beginPath();
          ctx.moveTo(0, -23);
          ctx.lineTo(-2.6, -18);
          ctx.lineTo(2.6, -18);
          ctx.closePath();
          ctx.fillStyle = rgbCss(stripeColor, 0.9);
          ctx.fill();

          // Classic trapezoidal origami hull with slight upward prow/stern curl
          ctx.beginPath();
          ctx.moveTo(-22, -7.2);
          ctx.quadraticCurveTo(-11, -3.6, 0, -2.2);
          ctx.quadraticCurveTo(11, -3.6, 23, -8.2);
          ctx.quadraticCurveTo(18.5, -1, 14.2, 3.2);
          ctx.quadraticCurveTo(0, 4.4, -13.5, 3.2);
          ctx.quadraticCurveTo(-18, -0.5, -22, -7.2);
          ctx.closePath();
          ctx.fillStyle = rgbCss(hullColor);
          ctx.fill();

          // Playful cartoon hull stripe band
          ctx.beginPath();
          ctx.moveTo(-18.6, -4.2);
          ctx.quadraticCurveTo(0, 0.2, 19.6, -4.8);
          ctx.strokeStyle = rgbCss(stripeColor, 0.85);
          ctx.lineWidth = 1.9;
          ctx.stroke();

          // Outer hull cartoon outline
          ctx.beginPath();
          ctx.moveTo(-22, -7.2);
          ctx.quadraticCurveTo(-11, -3.6, 0, -2.2);
          ctx.quadraticCurveTo(11, -3.6, 23, -8.2);
          ctx.quadraticCurveTo(18.5, -1, 14.2, 3.2);
          ctx.quadraticCurveTo(0, 4.4, -13.5, 3.2);
          ctx.quadraticCurveTo(-18, -0.5, -22, -7.2);
          ctx.closePath();
          ctx.strokeStyle = rgbCss(outlineColor, 0.94);
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Center hull crease line
          ctx.beginPath();
          ctx.moveTo(0, -2.2);
          ctx.lineTo(0, 3.6);
          ctx.strokeStyle = rgbCss(outlineColor, 0.28);
          ctx.lineWidth = 1;
          ctx.stroke();

          // Night-time cozy warm lantern dot on the deck edge so the boat pops gently after dark
          if (nightFactor > 0.35) {
            const lanternAlpha = ((nightFactor - 0.35) / 0.65) * 0.85;
            ctx.beginPath();
            ctx.arc(10.5, -4.2, 4.2, 0, Math.PI * 2);
            ctx.fillStyle = rgbCss([253, 224, 71], lanternAlpha * 0.26);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(10.5, -4.2, 1.4, 0, Math.PI * 2);
            ctx.fillStyle = rgbCss([254, 240, 138], lanternAlpha);
            ctx.fill();
          }

          ctx.restore();
        };

        const boatConfigs: Array<{
          speedPxPerMs: number;
          offsetFrac: number;
          scale: number;
          variant: 'classic' | 'cream';
          bobPhaseOffset: number;
        }> = [
          {
            speedPxPerMs: 0.022,
            offsetFrac: 0.22,
            scale: boatScaleBase,
            variant: 'classic',
            bobPhaseOffset: 0,
          },
        ];

        if (canvas.width >= 768) {
          boatConfigs.push({
            speedPxPerMs: 0.015,
            offsetFrac: 0.66,
            scale: 0.72,
            variant: 'cream',
            bobPhaseOffset: 2.3,
          });
        }

        const safeRightX = Math.max(180, canvas.width - (canvas.width < 640 ? 155 : 255));
        const span = safeRightX + 110;
        for (let i = 0; i < boatConfigs.length; i++) {
          const cfg = boatConfigs[i]!;
          const rawPos = prefersReducedMotion
            ? Math.min(safeRightX - 40, canvas.width * cfg.offsetFrac) + 55
            : (timestamp * cfg.speedPxPerMs + canvas.width * cfg.offsetFrac) % span;
          const bx = rawPos - 55;
          const leftFade = bx < 20 ? Math.max(0, (bx + 45) / 65) : 1;
          const rightFade = bx > safeRightX - 45 ? Math.max(0, (safeRightX + 10 - bx) / 55) : 1;
          const boatAlpha = boatFade * Math.min(leftFade, rightFade);
          const waveY = getFrontWaveY(bx);
          const slope = (getFrontWaveY(bx + 10) - getFrontWaveY(bx - 10)) / 20;
          const bobOffset = Math.sin(phase * 1.15 + cfg.bobPhaseOffset) * 1.1 * ampScale * rainBounce;
          const by = waveY + 1.8 + bobOffset;
          const tilt =
            Math.atan(slope) +
            Math.sin(phase * 1.45 + cfg.bobPhaseOffset) * 0.048 * ampScale * rainBounce;

          drawCartoonyPaperBoat(bx, by, cfg.scale, tilt, boatAlpha, cfg.variant);
          if (boatAlpha > 0.05) {
            activeBoats.push({
              x: bx,
              y: waveY + 0.5,
              tilt,
              scale: cfg.scale,
              alpha: boatAlpha,
            });
          }
        }
      }

      // Front pooled water body with richer vertical depth gradient
      const topWaterRgb = mixRgb([134, 186, 228], [50, 108, 170], nightFactor);
      const bottomWaterRgb = mixRgb([78, 132, 182], [9, 24, 48], nightFactor);
      const waterGrad = ctx.createLinearGradient(0, surfaceY - 4, 0, bottomY + 6);
      waterGrad.addColorStop(0, rgbCss(topWaterRgb, lerp(0.38, 0.38, nightFactor) + cloudFlash * 0.09));
      waterGrad.addColorStop(1, rgbCss(bottomWaterRgb, lerp(0.62, 0.68, nightFactor) + cloudFlash * 0.06));

      ctx.beginPath();
      ctx.moveTo(0, bottomY + 6);
      for (let x = 0; x <= canvas.width + stepX; x += stepX) {
        const clampedX = Math.min(x, canvas.width);
        ctx.lineTo(clampedX, getFrontWaveY(clampedX));
      }
      ctx.lineTo(canvas.width, bottomY + 6);
      ctx.closePath();
      ctx.fillStyle = waterGrad;
      ctx.fill();

      // Natural minimalist stepping stones & small rain lily leaves in the puddle corridor
      if (poolHeight > 14 && canvas.width > 640) {
        const lilyRgb = mixRgb([74, 138, 92], [32, 74, 56], nightFactor);
        const stoneRgb = mixRgb([112, 128, 146], [42, 54, 74], nightFactor);
        const lilyPositions = [
          { x: canvas.width * 0.385, rx: 16, ry: 4.5, kind: 'lily' },
          { x: canvas.width * 0.765, rx: 18, ry: 4.8, kind: 'lily' },
          { x: canvas.width * 0.84, rx: 14, ry: 4.2, kind: 'stone' },
        ];
        for (let i = 0; i < lilyPositions.length; i++) {
          const item = lilyPositions[i]!;
          const bob = Math.sin(phase * 0.9 + i * 2.1) * 0.9 * ampScale;
          const iy = surfaceY + poolHeight * 0.44 + bob;
          ctx.beginPath();
          ctx.ellipse(item.x, iy, item.rx, item.ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = rgbCss(
            item.kind === 'lily' ? lilyRgb : stoneRgb,
            lerp(0.55, 0.46, nightFactor)
          );
          ctx.fill();
        }
      }

      // Luminous meniscus line along the pooled water crest
      const crestRgb = mixRgb([255, 255, 255], [186, 230, 253], nightFactor);
      const crestAlpha = Math.min(0.82, lerp(0.66, 0.42, nightFactor) + cloudFlash * 0.22);
      ctx.beginPath();
      for (let x = 0; x <= canvas.width + stepX; x += stepX) {
        const clampedX = Math.min(x, canvas.width);
        const waveY = getFrontWaveY(clampedX);
        if (x === 0) {
          ctx.moveTo(clampedX, waveY);
        } else {
          ctx.lineTo(clampedX, waveY);
        }
      }
      ctx.strokeStyle = rgbCss(crestRgb, crestAlpha);
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Trailing wake ripples on the water surface behind each floating paper boat
      for (let i = 0; i < activeBoats.length; i++) {
        const b = activeBoats[i]!;
        const wakePulse = prefersReducedMotion ? 0 : Math.sin(phase * 2.2 + i * 1.9) * 1.8;
        ctx.strokeStyle = rgbCss(crestRgb, Math.min(0.75, crestAlpha * 0.85) * b.alpha);
        ctx.lineWidth = 1.2 * b.scale;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(b.x - 16 * b.scale, b.y + 1.5);
        ctx.quadraticCurveTo(
          b.x - (26 + wakePulse) * b.scale,
          b.y + 2.8,
          b.x - (37 + wakePulse * 1.4) * b.scale,
          b.y + 1.2
        );
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(b.x - 10 * b.scale, b.y + 4.2);
        ctx.quadraticCurveTo(
          b.x - (18 - wakePulse) * b.scale,
          b.y + 5.2,
          b.x - (27 - wakePulse) * b.scale,
          b.y + 4.4
        );
        ctx.stroke();
      }

      // Subtle reflective shimmer streaks inside the water body
      if (poolHeight > 12) {
        const shimmerAlpha = Math.min(0.32, lerp(0.22, 0.14, nightFactor) + cloudFlash * 0.12);
        ctx.strokeStyle = rgbCss(crestRgb, shimmerAlpha);
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          const bandY = surfaceY + poolHeight * (0.28 + i * 0.18);
          const span = Math.min(110, canvas.width * 0.14);
          const offset = ((i * 293 + (prefersReducedMotion ? 0 : timestamp * (0.012 + i * 0.003))) % (canvas.width + span)) - span;
          ctx.beginPath();
          ctx.moveTo(offset, bandY);
          ctx.lineTo(offset + span * (0.55 + (i % 2) * 0.25), bandY);
          ctx.stroke();
        }
      }
    };

    const drawFogLayer = (fogIntensity: number, timestamp: number) => {
      if (fogIntensity <= 0.02) return;
      const mistRgb = mixRgb([232, 238, 245], [30, 41, 59], nightFactor);
      const t = prefersReducedMotion ? 0 : timestamp;
      const pulse = Math.sin(t * 0.0005) * 0.025;
      const baseAlpha = Math.min(0.55, Math.max(0, fogIntensity * lerp(0.46, 0.34, nightFactor) + pulse));

      const fogGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      fogGrad.addColorStop(0, rgbCss(mistRgb, baseAlpha * 0.28));
      fogGrad.addColorStop(0.55, rgbCss(mistRgb, baseAlpha * 0.68));
      fogGrad.addColorStop(1, rgbCss(mistRgb, baseAlpha));
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const drawSeasonalFooterEffects = (dt: number, timestamp: number, bottomY: number) => {
      if (bottomY <= 0 || bottomY > canvas.height + 54) return;

      const bloomW = skyState.bloomGroundIntensity;
      const dryW = skyState.dryGroundIntensity;
      const windW = skyState.windGroundIntensity;
      const totalNonRain = bloomW + dryW + windW;
      if (totalNonRain < 0.01) return;

      const t = prefersReducedMotion ? 0 : timestamp;
      const safeRightRatio = Math.max(
        0.55,
        (canvas.width - (canvas.width < 640 ? 150 : 255)) / Math.max(1, canvas.width)
      );

      // 1. Transition I (bloom): cool mist veil + morning dew puddle with soft daytime rainbow arc
      if (bloomW > 0.01) {
        const mistHeight = 56;
        const mistRgb = mixRgb([248, 252, 255], [148, 197, 255], nightFactor);
        const mistAlpha = lerp(0.32, 0.11, nightFactor) * bloomW;
        const mistGrad = ctx.createLinearGradient(0, bottomY - mistHeight, 0, bottomY + 4);
        mistGrad.addColorStop(0, rgbCss(mistRgb, 0));
        mistGrad.addColorStop(0.55, rgbCss(mistRgb, mistAlpha * 0.45));
        mistGrad.addColorStop(1, rgbCss(mistRgb, mistAlpha));
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, bottomY - mistHeight, canvas.width, mistHeight + 4);

        const sheenRgb = mixRgb([255, 255, 255], [186, 230, 253], nightFactor);
        ctx.beginPath();
        ctx.strokeStyle = rgbCss(sheenRgb, lerp(0.28, 0.14, nightFactor) * bloomW);
        ctx.lineWidth = 1;
        ctx.moveTo(0, bottomY - 2);
        ctx.lineTo(canvas.width, bottomY - 2);
        ctx.stroke();

        // Shallow morning dew puddle + subtle micro rainbow ribbon on daylight left flank
        const dewPuddleX = Math.min(canvas.width * 0.21, canvas.width * safeRightRatio * 0.34);
        const dewPuddleRx = canvas.width < 640 ? 44 : 74;
        const dewPuddleY = bottomY - 1.5;
        const dewPoolRgb = mixRgb([125, 200, 248], [32, 64, 114], nightFactor);

        ctx.beginPath();
        ctx.ellipse(dewPuddleX, dewPuddleY, dewPuddleRx, 5.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = rgbCss(dewPoolRgb, lerp(0.36, 0.42, nightFactor) * bloomW);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(dewPuddleX, dewPuddleY - 0.5, dewPuddleRx * 0.96, 4.4, 0, Math.PI * 1.05, Math.PI * 1.95);
        ctx.strokeStyle = rgbCss(sheenRgb, lerp(0.52, 0.32, nightFactor) * bloomW);
        ctx.lineWidth = 1.1;
        ctx.stroke();

        if (nightFactor < 0.65 && canvas.width >= 640) {
          const bowAlpha = (1 - nightFactor / 0.65) * bloomW * 0.24;
          const bowColors: RgbTuple[] = [
            [125, 211, 252],
            [249, 168, 212],
            [253, 224, 71],
          ];
          for (let r = 0; r < bowColors.length; r++) {
            ctx.beginPath();
            ctx.arc(dewPuddleX - 18, bottomY - 1, 34 - r * 3.2, Math.PI * 1.16, Math.PI * 1.84);
            ctx.strokeStyle = rgbCss(bowColors[r]!, bowAlpha);
            ctx.lineWidth = 2.2;
            ctx.stroke();
          }
        }
      }

      // 2. Dry Season (dry): warm golden horizon shimmer + garden pebbles
      if (dryW > 0.01) {
        const dryBandH = 48;
        const dryGlowRgb = mixRgb([251, 191, 36], [100, 116, 139], nightFactor);
        const dryGlowAlpha = lerp(0.14, 0.08, nightFactor) * dryW;
        const dryGrad = ctx.createLinearGradient(0, bottomY - dryBandH, 0, bottomY + 4);
        dryGrad.addColorStop(0, rgbCss(dryGlowRgb, 0));
        dryGrad.addColorStop(1, rgbCss(dryGlowRgb, dryGlowAlpha));
        ctx.fillStyle = dryGrad;
        ctx.fillRect(0, bottomY - dryBandH, canvas.width, dryBandH + 4);

        if (nightFactor < 0.75) {
          const dayOnly = (1 - nightFactor) * dryW;
          for (let wave = 0; wave < 2; wave++) {
            const baseWaveY = bottomY - 11 - wave * 11;
            ctx.beginPath();
            ctx.strokeStyle = rgbCss([254, 243, 199], (0.22 - wave * 0.06) * dayOnly);
            ctx.lineWidth = 1;
            for (let x = 0; x <= canvas.width + 24; x += 24) {
              const clampedX = Math.min(x, canvas.width);
              const shimmerY =
                baseWaveY + Math.sin(clampedX * 0.015 + t * 0.0028 + wave * 1.8) * 1.4;
              if (x === 0) ctx.moveTo(clampedX, shimmerY);
              else ctx.lineTo(clampedX, shimmerY);
            }
            ctx.stroke();
          }
        }

        // Rounded cartoony sandstone garden pebble clusters anchored at footer floor
        const pebbleDark = mixRgb([148, 139, 128], [52, 60, 76], nightFactor);
        const pebbleLight = mixRgb([214, 204, 189], [82, 92, 112], nightFactor);
        const pebbleOutline = mixRgb([87, 83, 78], [30, 41, 59], nightFactor);
        const rockClusters = [
          { xRatio: 0.13, scale: 1 },
          { xRatio: Math.min(0.71, safeRightRatio - 0.05), scale: 0.88 },
        ].filter((c) => (canvas.width >= 640 || c.xRatio < 0.5) && c.xRatio <= safeRightRatio);

        for (let c = 0; c < rockClusters.length; c++) {
          const cl = rockClusters[c]!;
          const cx = cl.xRatio * canvas.width;
          const cy = bottomY + 1;
          const pebbles = [
            { dx: -11 * cl.scale, rx: 9.5 * cl.scale, ry: 5.2 * cl.scale },
            { dx: 7 * cl.scale, rx: 7 * cl.scale, ry: 4.1 * cl.scale },
            { dx: -1 * cl.scale, rx: 12 * cl.scale, ry: 6.2 * cl.scale },
          ];
          for (let p = 0; p < pebbles.length; p++) {
            const pb = pebbles[p]!;
            ctx.save();
            ctx.globalAlpha = dryW * lerp(0.92, 0.85, nightFactor);
            ctx.beginPath();
            ctx.ellipse(cx + pb.dx, cy, pb.rx, pb.ry, 0, Math.PI, 0);
            ctx.closePath();
            ctx.fillStyle = rgbCss(p === 2 ? pebbleLight : pebbleDark);
            ctx.fill();
            ctx.strokeStyle = rgbCss(pebbleOutline, 0.72);
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 3. Transition II (autumn): warm breezy floor glow, wind gust ribbons & mini left-flank paper kite
      if (windW > 0.01) {
        const windBandH = 52;
        const windFloorRgb = mixRgb([251, 191, 128], [217, 119, 6], nightFactor);
        const windFloorAlpha = lerp(0.15, 0.08, nightFactor) * windW;
        const windGrad = ctx.createLinearGradient(0, bottomY - windBandH, 0, bottomY + 4);
        windGrad.addColorStop(0, rgbCss(windFloorRgb, 0));
        windGrad.addColorStop(1, rgbCss(windFloorRgb, windFloorAlpha));
        ctx.fillStyle = windGrad;
        ctx.fillRect(0, bottomY - windBandH, canvas.width, windBandH + 4);

        const gustRgb = mixRgb([255, 250, 244], [253, 230, 138], nightFactor);
        for (let i = 0; i < footerWindGusts.length; i++) {
          const g = footerWindGusts[i]!;
          const startX = g.xRatio * (canvas.width + g.length * 2) - g.length;
          const endX = startX + g.length;
          const baseY = bottomY - g.offsetFromBottom;

          const grad = ctx.createLinearGradient(startX, baseY, endX, baseY);
          const peakAlpha = g.opacity * windW * lerp(1.0, 0.72, nightFactor);
          grad.addColorStop(0, rgbCss(gustRgb, 0));
          grad.addColorStop(0.35, rgbCss(gustRgb, peakAlpha));
          grad.addColorStop(0.7, rgbCss(gustRgb, peakAlpha * 0.85));
          grad.addColorStop(1, rgbCss(gustRgb, 0));

          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.lineCap = 'round';
          const segs = 12;
          for (let s = 0; s <= segs; s++) {
            const frac = s / segs;
            const gx = startX + frac * g.length;
            const gy = baseY + Math.sin(frac * Math.PI * 2 + t * 0.004 + g.phase) * g.amplitude;
            if (s === 0) ctx.moveTo(gx, gy);
            else ctx.lineTo(gx, gy);
          }
          ctx.stroke();

          if (!prefersReducedMotion && dt > 0) {
            g.xRatio += g.speedX * dt;
            if (g.xRatio > 1.05) {
              g.xRatio = -0.05;
              g.offsetFromBottom = 14 + Math.random() * 40;
            }
          }
        }

        // Playful mini paper kite dancing in the open left corridor on breezy days (well left of footer text)
        if (canvas.width >= 900 && nightFactor < 0.75) {
          const kiteAlpha = windW * Math.min(1, (0.75 - nightFactor) / 0.35);
          const anchorX = canvas.width * 0.068;
          const anchorY = bottomY + 2;
          const kiteX = canvas.width * 0.105 + Math.sin(t * 0.0014) * 9;
          const kiteY = bottomY - 102 + Math.cos(t * 0.0021) * 4.5;
          const kiteTilt = 0.24 + Math.sin(t * 0.0024) * 0.08;
          const stringRgb = mixRgb([100, 116, 139], [148, 163, 184], nightFactor);

          ctx.save();
          ctx.globalAlpha = kiteAlpha;
          ctx.beginPath();
          ctx.moveTo(anchorX, anchorY);
          ctx.quadraticCurveTo((anchorX + kiteX) * 0.5 - 6, (anchorY + kiteY) * 0.5 + 8, kiteX, kiteY + 3);
          ctx.strokeStyle = rgbCss(stringRgb, 0.45);
          ctx.lineWidth = 1;
          ctx.stroke();

          // Fluttering ribbon tail
          ctx.beginPath();
          ctx.moveTo(kiteX - 2, kiteY + 9);
          for (let seg = 1; seg <= 6; seg++) {
            const tx = kiteX - 2 - seg * 4.2;
            const ty = kiteY + 9 + seg * 2.2 + Math.sin(t * 0.009 - seg * 0.9) * 2.6;
            ctx.lineTo(tx, ty);
          }
          ctx.strokeStyle = rgbCss([249, 115, 22], 0.85);
          ctx.lineWidth = 1.4;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.translate(kiteX, kiteY);
          ctx.rotate(kiteTilt);
          ctx.lineJoin = 'round';

          // Kite diamond halves
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(-7.5, 0);
          ctx.lineTo(0, 11);
          ctx.closePath();
          ctx.fillStyle = rgbCss([251, 146, 60]);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(7.5, 0);
          ctx.lineTo(0, 11);
          ctx.closePath();
          ctx.fillStyle = rgbCss([254, 240, 138]);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(7.5, 0);
          ctx.lineTo(0, 11);
          ctx.lineTo(-7.5, 0);
          ctx.closePath();
          ctx.strokeStyle = rgbCss([51, 65, 85], 0.9);
          ctx.lineWidth = 1.3;
          ctx.stroke();

          // Spar cross lines
          ctx.beginPath();
          ctx.moveTo(0, -9.5);
          ctx.lineTo(0, 10.5);
          ctx.moveTo(-7, 0);
          ctx.lineTo(7, 0);
          ctx.strokeStyle = rgbCss([51, 65, 85], 0.35);
          ctx.lineWidth = 0.9;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Shared low botanical grass / ilalang silhouette along footer bottom edge (strictly below text)
      const grassWeight = Math.min(1, bloomW + windW + dryW * 0.55);
      if (grassWeight > 0.01) {
        const bloomDay: RgbTuple = [62, 138, 88];
        const bloomNight: RgbTuple = [34, 82, 64];
        const dryDay: RgbTuple = [172, 148, 86];
        const dryNight: RgbTuple = [56, 62, 56];
        const windDay: RgbTuple = [194, 136, 62];
        const windNight: RgbTuple = [110, 78, 50];

        const activeSum = Math.max(0.001, bloomW + dryW + windW);
        const targetDay: [number, number, number] = [
          (bloomDay[0] * bloomW + dryDay[0] * dryW + windDay[0] * windW) / activeSum,
          (bloomDay[1] * bloomW + dryDay[1] * dryW + windDay[1] * windW) / activeSum,
          (bloomDay[2] * bloomW + dryDay[2] * dryW + windDay[2] * windW) / activeSum,
        ];
        const targetNight: [number, number, number] = [
          (bloomNight[0] * bloomW + dryNight[0] * dryW + windNight[0] * windW) / activeSum,
          (bloomNight[1] * bloomW + dryNight[1] * dryW + windNight[1] * windW) / activeSum,
          (bloomNight[2] * bloomW + dryNight[2] * dryW + windNight[2] * windW) / activeSum,
        ];
        const grassRgb = mixRgb(targetDay, targetNight, nightFactor);
        const grassAlpha = grassWeight * lerp(0.38, 0.34, nightFactor);
        const dewRgb = mixRgb([255, 255, 255], [186, 230, 253], nightFactor);

        // Cohesive thin turf ground strip anchoring the clumps to bottomY
        const turfGrad = ctx.createLinearGradient(0, bottomY - 11, 0, bottomY + 4);
        turfGrad.addColorStop(0, rgbCss(grassRgb, 0));
        turfGrad.addColorStop(1, rgbCss(grassRgb, grassAlpha * 0.68));
        ctx.fillStyle = turfGrad;
        ctx.fillRect(0, bottomY - 11, canvas.width, 15);

        ctx.lineCap = 'round';
        for (let i = 0; i < footerGrass.length; i++) {
          const b = footerGrass[i]!;
          const bx = b.xRatio * canvas.width;
          const by = bottomY + 3;
          const heightScale = (bloomW * 1.0 + dryW * 0.66 + windW * 1.2) / activeSum;
          const h = b.height * heightScale;

          const gustWave = Math.sin(t * 0.0052 - b.xRatio * 10 + b.phase);
          const gentleSway = Math.sin(t * 0.0019 + b.phase);
          const windExtraSway = skyState.windBoost * (2.6 + gustWave * 2.2);
          const swayPx =
            (bloomW * (gentleSway * 2.2 + b.lean * 9) +
              dryW * (gentleSway * 1.0 + b.lean * 6) +
              windW * (10.5 + gustWave * 5.0 + b.lean * 6)) /
              activeSum +
            windExtraSway;

          const tipX = bx + swayPx;
          const tipY = by - h;
          const ctrlX = bx + swayPx * 0.36;
          const ctrlY = by - h * 0.55;

          // Tapered curved grass blade silhouette (wider root tapering to fine tip)
          const halfBase = b.width * 0.72;
          ctx.beginPath();
          ctx.fillStyle = rgbCss(grassRgb, grassAlpha);
          ctx.moveTo(bx - halfBase, by);
          ctx.quadraticCurveTo(ctrlX - halfBase * 0.32, ctrlY, tipX, tipY);
          ctx.quadraticCurveTo(ctrlX + halfBase * 0.32, ctrlY, bx + halfBase, by);
          ctx.closePath();
          ctx.fill();

          if (bloomW > 0.15 && b.hasDew) {
            const sparkle = prefersReducedMotion ? 0.65 : Math.max(0, Math.sin(t * 0.0032 + b.phase));
            if (sparkle > 0.15) {
              ctx.beginPath();
              ctx.fillStyle = rgbCss(dewRgb, sparkle * bloomW * lerp(0.55, 0.38, nightFactor));
              ctx.arc(tipX, tipY, 1.1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // 5. Foreground Cartoony Seasonal Accents anchored in footer turf (kept clear of bottom-right dock pills)
      // 5a. Transition I (bloom): cute post-rain cartoon mushrooms (soft bioluminescence at night) & fresh clover sprouts
      if (bloomW > 0.08) {
        const outlineColor = mixRgb([51, 65, 85], [30, 41, 59], nightFactor);
        const stalkColor = mixRgb([254, 249, 239], [198, 212, 228], nightFactor);
        const spotDayRgb: RgbTuple = [255, 253, 248];
        const spotGlowRgb: RgbTuple = [167, 243, 208];

        const drawCartoonMushroom = (
          mx: number,
          myBase: number,
          scale: number,
          variant: 'coral' | 'amber' | 'mint',
          idx: number
        ) => {
          const capDay: RgbTuple =
            variant === 'coral'
              ? [248, 113, 113]
              : variant === 'amber'
                ? [251, 146, 60]
                : [56, 189, 248];
          const capNight: RgbTuple =
            variant === 'coral'
              ? [190, 92, 118]
              : variant === 'amber'
                ? [180, 114, 72]
                : [45, 165, 185];
          const capRgb = mixRgb(capDay, capNight, nightFactor);
          const dotRgb = mixRgb(spotDayRgb, spotGlowRgb, nightFactor);
          const capW = 9.5 * scale;
          const capH = 7.4 * scale;
          const stalkH = 9.5 * scale;
          const capBaseY = myBase - stalkH + 2 * scale;

          ctx.save();
          ctx.globalAlpha = bloomW * lerp(0.96, 0.92, nightFactor);

          // Soft bioluminescent aura around damp rain mushrooms at night
          if (nightFactor > 0.22) {
            const pulse = prefersReducedMotion ? 0.9 : 0.8 + 0.2 * Math.sin(t * 0.0025 + idx * 1.7);
            const nightGlow = ((nightFactor - 0.22) / 0.78) * bloomW * pulse;
            const halo = ctx.createRadialGradient(mx, capBaseY - capH * 0.35, 1, mx, capBaseY - capH * 0.2, 22 * scale);
            halo.addColorStop(0, rgbCss(spotGlowRgb, 0.34 * nightGlow));
            halo.addColorStop(1, rgbCss(spotGlowRgb, 0));
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(mx, capBaseY - capH * 0.2, 22 * scale, 0, Math.PI * 2);
            ctx.fill();
          }

          // Plump cream cartoon stem
          ctx.beginPath();
          ctx.moveTo(mx - 2.3 * scale, capBaseY - 0.5);
          ctx.quadraticCurveTo(mx - 3.3 * scale, myBase, mx - 2.8 * scale, myBase);
          ctx.lineTo(mx + 2.8 * scale, myBase);
          ctx.quadraticCurveTo(mx + 3.3 * scale, myBase, mx + 2.3 * scale, capBaseY - 0.5);
          ctx.closePath();
          ctx.fillStyle = rgbCss(stalkColor);
          ctx.fill();
          ctx.strokeStyle = rgbCss(outlineColor, 0.82);
          ctx.lineWidth = 1.05;
          ctx.stroke();

          // Rounded umbrella cap
          ctx.beginPath();
          ctx.moveTo(mx - capW, capBaseY);
          ctx.quadraticCurveTo(mx - capW * 0.9, capBaseY - capH * 1.15, mx, capBaseY - capH * 1.25);
          ctx.quadraticCurveTo(mx + capW * 0.9, capBaseY - capH * 1.15, mx + capW, capBaseY);
          ctx.quadraticCurveTo(mx, capBaseY + 1.8 * scale, mx - capW, capBaseY);
          ctx.closePath();
          ctx.fillStyle = rgbCss(capRgb);
          ctx.fill();
          ctx.strokeStyle = rgbCss(outlineColor, 0.9);
          ctx.lineWidth = 1.2;
          ctx.lineJoin = 'round';
          ctx.stroke();

          // Cute cartoon spots on cap
          const spots = [
            { dx: -4.2 * scale, dy: -capH * 0.48, r: 1.55 * scale },
            { dx: 0.4 * scale, dy: -capH * 0.82, r: 1.8 * scale },
            { dx: 4.5 * scale, dy: -capH * 0.42, r: 1.45 * scale },
          ];
          ctx.fillStyle = rgbCss(dotRgb, lerp(0.92, 0.96, nightFactor));
          for (let s = 0; s < spots.length; s++) {
            const sp = spots[s]!;
            ctx.beginPath();
            ctx.arc(mx + sp.dx, capBaseY + sp.dy, sp.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        };

        const mushroomClusters: Array<{
          xRatio: number;
          scale: number;
          variant: 'coral' | 'amber' | 'mint';
          hasBaby: boolean;
        }> =
          canvas.width < 640
            ? [
                { xRatio: 0.14, scale: 0.95, variant: 'coral', hasBaby: true },
                { xRatio: 0.52, scale: 0.88, variant: 'mint', hasBaby: false },
              ]
            : [
                { xRatio: 0.11, scale: 1.05, variant: 'coral', hasBaby: true },
                { xRatio: 0.47, scale: 0.95, variant: 'amber', hasBaby: false },
                { xRatio: Math.min(0.73, safeRightRatio - 0.04), scale: 1.0, variant: 'mint', hasBaby: true },
              ];

        for (let i = 0; i < mushroomClusters.length; i++) {
          const mc = mushroomClusters[i]!;
          if (mc.xRatio > safeRightRatio) continue;
          const baseX = mc.xRatio * canvas.width;
          drawCartoonMushroom(baseX, bottomY + 3, mc.scale, mc.variant, i);
          if (mc.hasBaby) {
            drawCartoonMushroom(
              baseX + 12 * mc.scale,
              bottomY + 3,
              mc.scale * 0.62,
              mc.variant === 'coral' ? 'amber' : 'coral',
              i + 5
            );
          }
        }

        // Fresh lush clover leaf sprouts (no flowers, pure dewy foliage)
        const leafRgb = mixRgb([52, 198, 128], [38, 126, 92], nightFactor);
        const leafHighlightRgb = mixRgb([167, 243, 208], [94, 185, 148], nightFactor);
        const cloverSpots = (canvas.width < 640 ? [0.34] : [0.29, 0.61]).filter(
          (r) => r <= safeRightRatio
        );
        for (let i = 0; i < cloverSpots.length; i++) {
          const cx = cloverSpots[i]! * canvas.width;
          const cyBase = bottomY + 3;
          const sway = Math.sin(t * 0.0021 + i * 1.8) * 1.8 + skyState.windBoost * 2.1;
          const topX = cx + sway;
          const topY = cyBase - 14;

          ctx.save();
          ctx.globalAlpha = bloomW * lerp(0.95, 0.85, nightFactor);

          ctx.beginPath();
          ctx.moveTo(cx, cyBase);
          ctx.quadraticCurveTo(cx + sway * 0.35, cyBase - 7, topX, topY);
          ctx.strokeStyle = rgbCss(leafRgb);
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.stroke();

          const leaves = [
            { ang: -Math.PI * 0.82, rx: 4.1, ry: 2.8 },
            { ang: -Math.PI * 0.5, rx: 4.2, ry: 2.9 },
            { ang: -Math.PI * 0.18, rx: 4.1, ry: 2.8 },
          ];
          for (let l = 0; l < leaves.length; l++) {
            const lf = leaves[l]!;
            const lx = topX + Math.cos(lf.ang) * 3.4;
            const ly = topY + Math.sin(lf.ang) * 3.2;
            ctx.beginPath();
            ctx.ellipse(lx, ly, lf.rx, lf.ry, lf.ang, 0, Math.PI * 2);
            ctx.fillStyle = rgbCss(l === 1 ? leafHighlightRgb : leafRgb);
            ctx.fill();
            ctx.strokeStyle = rgbCss(outlineColor, 0.6);
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 5b. Dry Season (dry): mini cartoon sunflowers + cozy glowing night garden bollard lights
      if (dryW > 0.08) {
        const sunStemRgb = mixRgb([101, 138, 62], [58, 86, 52], nightFactor);
        const sunPetalRgb = mixRgb([250, 204, 21], [190, 148, 52], nightFactor);
        const sunCoreRgb = mixRgb([120, 53, 15], [69, 34, 16], nightFactor);
        const sunOutline = mixRgb([51, 65, 85], [30, 41, 59], nightFactor);
        const sunflowerSpots = [
          { xRatio: 0.105, h: 19 },
          { xRatio: 0.45, h: 17 },
          { xRatio: Math.min(0.68, safeRightRatio - 0.08), h: 21 },
        ].filter((s) => (canvas.width >= 640 || s.xRatio < 0.52) && s.xRatio <= safeRightRatio);

        for (let i = 0; i < sunflowerSpots.length; i++) {
          const sf = sunflowerSpots[i]!;
          const sx = sf.xRatio * canvas.width;
          const syBase = bottomY + 3;
          const sway = Math.sin(t * 0.0017 + i * 2.0) * 1.4 + skyState.windBoost * 1.8;
          const hx = sx + sway;
          const hy = syBase - sf.h;

          ctx.save();
          ctx.globalAlpha = dryW * lerp(0.95, 0.85, nightFactor);

          ctx.beginPath();
          ctx.moveTo(sx, syBase);
          ctx.quadraticCurveTo(sx + sway * 0.35, syBase - sf.h * 0.5, hx, hy);
          ctx.strokeStyle = rgbCss(sunStemRgb);
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Small side leaf
          ctx.beginPath();
          ctx.ellipse(sx + sway * 0.4 + 3.2, syBase - sf.h * 0.44, 3.6, 1.7, -0.35, 0, Math.PI * 2);
          ctx.fillStyle = rgbCss(sunStemRgb);
          ctx.fill();

          // 8 sunflower petals
          for (let p = 0; p < 8; p++) {
            const ang = (p / 8) * Math.PI * 2;
            const px = hx + Math.cos(ang) * 4.4;
            const py = hy + Math.sin(ang) * 4.4;
            ctx.beginPath();
            ctx.ellipse(px, py, 2.7, 1.65, ang, 0, Math.PI * 2);
            ctx.fillStyle = rgbCss(sunPetalRgb);
            ctx.fill();
            ctx.strokeStyle = rgbCss(sunOutline, 0.45);
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(hx, hy, 2.7, 0, Math.PI * 2);
          ctx.fillStyle = rgbCss(sunCoreRgb);
          ctx.fill();
          ctx.strokeStyle = rgbCss(sunOutline, 0.7);
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.restore();
        }

        // Cozy warm amber miniature garden lights nestled along pebbles at Night
        if (nightFactor > 0.18) {
          const lampGlowScale = ((nightFactor - 0.18) / 0.82) * dryW;
          const lampSpots = [0.16, 0.56, Math.min(0.74, safeRightRatio - 0.03)].filter(
            (r) => (canvas.width >= 640 || r < 0.6) && r <= safeRightRatio
          );
          for (let i = 0; i < lampSpots.length; i++) {
            const lx = lampSpots[i]! * canvas.width;
            const lyBase = bottomY + 3;
            const capY = lyBase - 16;
            const pulse = prefersReducedMotion ? 0.9 : 0.82 + 0.18 * Math.sin(t * 0.0028 + i * 2.1);
            const alpha = lampGlowScale * pulse;

            ctx.save();
            // Warm ground pool + bulb halo
            const halo = ctx.createRadialGradient(lx, capY, 1, lx, capY + 4, 24);
            halo.addColorStop(0, rgbCss([254, 240, 138], 0.55 * alpha));
            halo.addColorStop(0.45, rgbCss([251, 191, 36], 0.22 * alpha));
            halo.addColorStop(1, rgbCss([251, 191, 36], 0));
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(lx, capY + 4, 24, 0, Math.PI * 2);
            ctx.fill();

            // Dark sleek miniature post
            ctx.beginPath();
            ctx.moveTo(lx, lyBase);
            ctx.lineTo(lx, capY + 2);
            ctx.strokeStyle = rgbCss([51, 65, 85], alpha);
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Glowing bulb & small cap hat
            ctx.beginPath();
            ctx.arc(lx, capY + 1, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = rgbCss([254, 249, 195], Math.min(1, alpha * 1.1));
            ctx.fill();

            ctx.beginPath();
            ctx.arc(lx, capY - 1, 3.8, Math.PI, 0);
            ctx.closePath();
            ctx.fillStyle = rgbCss([30, 41, 59], alpha);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // 5c. Transition II (autumn): 2 origami paper pinwheels spinning with wind speed
      if (windW > 0.08) {
        const pinwheelSpots =
          canvas.width < 640
            ? [{ xRatio: 0.16, h: 22, scale: 0.85 }]
            : [
                { xRatio: 0.155, h: 26, scale: 1 },
                { xRatio: Math.min(0.75, safeRightRatio - 0.04), h: 22, scale: 0.82 },
              ];
        const postRgb = mixRgb([120, 86, 58], [92, 70, 52], nightFactor);
        const outlineRgb = mixRgb([51, 65, 85], [30, 41, 59], nightFactor);
        const bladeA = mixRgb([251, 146, 60], [217, 119, 6], nightFactor);
        const bladeB = mixRgb([254, 243, 199], [226, 204, 152], nightFactor);

        for (let i = 0; i < pinwheelSpots.length; i++) {
          const pw = pinwheelSpots[i]!;
          if (pw.xRatio > safeRightRatio) continue;
          const px = pw.xRatio * canvas.width;
          const pyBase = bottomY + 3;
          const windBend = 2.6 + Math.sin(t * 0.004 + i * 1.5) * 1.4 + skyState.windBoost * 2.5;
          const hubX = px + windBend;
          const hubY = pyBase - pw.h;

          ctx.save();
          ctx.globalAlpha = windW * lerp(0.95, 0.9, nightFactor);

          // Wooden stick anchored in grass
          ctx.beginPath();
          ctx.moveTo(px, pyBase);
          ctx.quadraticCurveTo(px + windBend * 0.35, pyBase - pw.h * 0.5, hubX, hubY);
          ctx.strokeStyle = rgbCss(postRgb);
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Spinning 4-blade paper pinwheel head
          ctx.translate(hubX, hubY);
          ctx.scale(pw.scale, pw.scale);
          ctx.rotate(pinwheelAngle + i * 0.8);
          ctx.lineJoin = 'round';

          for (let bIdx = 0; bIdx < 4; bIdx++) {
            ctx.save();
            ctx.rotate((bIdx * Math.PI) / 2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(6.5, -3.5, 9.5, -8.5);
            ctx.lineTo(1.2, -9.5);
            ctx.closePath();
            ctx.fillStyle = rgbCss(bIdx % 2 === 0 ? bladeA : bladeB);
            ctx.fill();
            ctx.strokeStyle = rgbCss(outlineRgb, 0.82);
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.restore();
          }

          // Center pin (subtle warm amber glow at night)
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = rgbCss(
            nightFactor > 0.35 ? [254, 240, 138] : [255, 255, 255]
          );
          ctx.fill();
          ctx.strokeStyle = rgbCss(outlineRgb, 0.85);
          ctx.lineWidth = 0.95;
          ctx.stroke();

          ctx.restore();
        }
      }

      // 6. Floating ground motes (dew glints in Transition I, golden dust in Dry, kapok parachutes in Transition II)
      const moteSum = Math.max(0.001, bloomW + dryW + windW);
      const moteDayRgb: [number, number, number] = [
        (240 * bloomW + 251 * dryW + 255 * windW) / moteSum,
        (253 * bloomW + 191 * dryW + 247 * windW) / moteSum,
        (244 * bloomW + 36 * dryW + 237 * windW) / moteSum,
      ];
      const moteNightRgb: [number, number, number] = [
        (167 * bloomW + 203 * dryW + 254 * windW) / moteSum,
        (243 * bloomW + 213 * dryW + 243 * windW) / moteSum,
        (208 * bloomW + 225 * dryW + 199 * windW) / moteSum,
      ];
      const moteRgb = mixRgb(moteDayRgb, moteNightRgb, nightFactor);

      for (let i = 0; i < footerMotes.length; i++) {
        const m = footerMotes[i]!;
        const mx = m.xRatio * canvas.width;
        const my = bottomY - m.offsetFromBottom;
        const pulse = prefersReducedMotion ? 0.8 : 0.55 + 0.45 * Math.sin(t * 0.0035 + m.phase);
        const alpha = m.opacity * Math.min(1, totalNonRain) * pulse * lerp(0.95, 0.68, nightFactor);

        if (windW > 0.25 && i % 3 === 0) {
          // Delicate kapok / dandelion parachute wisps drifting in Transition II gusts
          const tilt = Math.sin(t * 0.003 + m.phase) * 0.35 + 0.22;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(tilt);
          ctx.strokeStyle = rgbCss(moteRgb, Math.min(1, alpha * 1.1));
          ctx.lineWidth = 0.9;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, 4.2);
          ctx.moveTo(0, 0);
          ctx.lineTo(-2.6, -2.4);
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -3.1);
          ctx.moveTo(0, 0);
          ctx.lineTo(2.6, -2.4);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 4.4, 0.95, 0, Math.PI * 2);
          ctx.fillStyle = rgbCss(moteRgb, alpha);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.fillStyle = rgbCss(moteRgb, alpha);
          ctx.arc(mx, my, m.radius * (windW > 0.3 ? 1.15 : 1), 0, Math.PI * 2);
          ctx.fill();
        }

        if (!prefersReducedMotion && dt > 0) {
          const horizMult = (bloomW * 0.55 + dryW * 0.45 + windW * 3.8) / moteSum;
          m.xRatio += m.speedX * horizMult * dt;
          m.offsetFromBottom += (m.speedY * (dryW > 0.3 ? 0.5 : 0.12) + Math.sin(t * 0.002 + m.phase) * 0.08) * dt;

          if (m.xRatio > 1.03) m.xRatio = -0.02;
          if (m.offsetFromBottom > 64) {
            m.offsetFromBottom = 6 + Math.random() * 14;
            m.xRatio = Math.random();
          }
          if (m.offsetFromBottom < 4) m.offsetFromBottom = 56;
        }
      }
    };

    const drawRainLayer = (
      dt: number,
      intensity: number,
      waterGeo: { inView: boolean; bottomY: number; surfaceY: number; poolHeight: number }
    ) => {
      if (intensity < 0.01 && rainRipples.length === 0 && rainSplashes.length === 0) return;

      const dayRainRgb: RgbTuple = [74, 110, 148];
      const nightRainRgb: RgbTuple = [186, 214, 245];
      const rainRgb = mixRgb(dayRainRgb, nightRainRgb, nightFactor);
      const alphaScale = lerp(0.95, 0.72, nightFactor) * intensity;

      if (intensity >= 0.01) {
        ctx.lineWidth = 1.1;
        ctx.lineCap = 'round';

        for (let i = 0; i < rainDrops.length; i++) {
          const drop = rainDrops[i]!;
          ctx.beginPath();
          ctx.strokeStyle = rgbCss(rainRgb, drop.opacity * alphaScale);
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x + drop.speedX * 1.4, drop.y + drop.length);
          ctx.stroke();

          if (!prefersReducedMotion && dt > 0) {
            drop.x += drop.speedX * dt;
            drop.y += drop.speedY * dt;

            const depthBand = Math.min(12, Math.max(4, waterGeo.poolHeight * 0.3));
            const impactY = waterGeo.surfaceY + 2 + drop.surfaceBias * depthBand;

            if (waterGeo.inView && drop.y >= impactY) {
              if (impactY >= -10 && impactY <= canvas.height + 6) {
                const offsetFromBottom = waterGeo.bottomY - impactY;
                if (rainRipples.length < 28 && Math.random() < 0.42) {
                  rainRipples.push({
                    x: drop.x,
                    offsetFromBottom,
                    radius: 2,
                    maxRadius: Math.random() * 9 + 7,
                    opacity: 0.3 * alphaScale,
                  });
                }

                if (rainSplashes.length < 40 && Math.random() < 0.52) {
                  const dropletCount = Math.random() < 0.5 ? 2 : 3;
                  for (let s = 0; s < dropletCount; s++) {
                    rainSplashes.push({
                      x: drop.x,
                      offsetFromBottom,
                      baseOffsetFromBottom: offsetFromBottom - 1,
                      vx: (Math.random() - 0.5) * 1.8,
                      vy: -(Math.random() * 1.6 + 1.4),
                      size: Math.random() * 0.85 + 0.85,
                      opacity: 0.48 * alphaScale,
                    });
                  }
                }

                waterFillRatio = Math.min(1, waterFillRatio + 0.00022);
              }

              drop.y = -drop.length - Math.random() * 40;
              drop.x = Math.random() * (canvas.width + 160) - 40;
            } else if (drop.y > canvas.height + 24) {
              // When scrolled above the footer, drops fall cleanly past viewport with no mid-air splash
              drop.y = -drop.length - Math.random() * 40;
              drop.x = Math.random() * (canvas.width + 160) - 40;
            }
          }
        }
      }

      if (!prefersReducedMotion) {
        for (let i = rainRipples.length - 1; i >= 0; i--) {
          const ripple = rainRipples[i]!;
          const drawY = waterGeo.bottomY - ripple.offsetFromBottom;
          if (drawY >= -16 && drawY <= canvas.height + 16) {
            ctx.beginPath();
            ctx.strokeStyle = rgbCss(rainRgb, ripple.opacity);
            ctx.lineWidth = 0.95;
            ctx.ellipse(ripple.x, drawY, ripple.radius, ripple.radius * 0.28, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          if (dt > 0) {
            ripple.radius += 0.38 * dt;
            ripple.opacity -= 0.013 * dt;
            if (ripple.opacity <= 0.01 || ripple.radius >= ripple.maxRadius) {
              rainRipples.splice(i, 1);
            }
          }
        }

        for (let i = rainSplashes.length - 1; i >= 0; i--) {
          const sp = rainSplashes[i]!;
          const drawY = waterGeo.bottomY - sp.offsetFromBottom;
          if (drawY >= -16 && drawY <= canvas.height + 16) {
            ctx.beginPath();
            ctx.fillStyle = rgbCss(rainRgb, sp.opacity);
            ctx.arc(sp.x, drawY, sp.size, 0, Math.PI * 2);
            ctx.fill();
          }

          if (dt > 0) {
            sp.x += sp.vx * dt;
            sp.offsetFromBottom -= sp.vy * dt;
            sp.vy += 0.19 * dt;
            sp.opacity -= 0.018 * dt;
            if (sp.opacity <= 0.01 || (sp.vy > 0 && sp.offsetFromBottom <= sp.baseOffsetFromBottom)) {
              rainSplashes.splice(i, 1);
            }
          }
        }
      }
    };

    const getFireflyHabitat = () => {
      if (!footerEl || !footerEl.isConnected) {
        footerEl = document.getElementById('site-footer');
      }
      if (!contactEl || !contactEl.isConnected) {
        contactEl = document.getElementById('contact');
      }
      if (!footerEl && !contactEl) {
        return { active: false, topY: 0, bottomY: 0, span: 0 };
      }

      const footerRect = footerEl?.getBoundingClientRect();
      const contactRect = contactEl?.getBoundingClientRect();
      const bottomY = (footerRect ? footerRect.bottom : contactRect!.bottom) - 6;
      const rawTopY = contactRect ? contactRect.top + 18 : bottomY - 220;
      const topY = Math.max(rawTopY, bottomY - 540);
      const span = Math.max(120, bottomY - topY);
      const inView = bottomY >= -24 && topY <= canvas.height + 24;

      return { active: inView, topY, bottomY, span };
    };

    const drawFirefliesLayer = (dt: number, timestamp: number, intensity: number) => {
      const visibility = intensity * nightFactor;
      if (visibility < 0.05) return;

      const habitat = getFireflyHabitat();
      if (!habitat.active || habitat.span <= 0) return;

      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i]!;
        if (!prefersReducedMotion && dt > 0) {
          f.localX += f.speedX * dt;
          f.localY += f.speedY * dt;
          if (f.localX < -28) {
            f.localX = -28;
            f.speedX = Math.abs(f.speedX);
          } else if (f.localX > 28) {
            f.localX = 28;
            f.speedX = -Math.abs(f.speedX);
          }
          if (f.localY < -16) {
            f.localY = -16;
            f.speedY = Math.abs(f.speedY);
          } else if (f.localY > 16) {
            f.localY = 16;
            f.speedY = -Math.abs(f.speedY);
          }
        }

        const drawX = f.xRatio * canvas.width + f.localX;
        const drawY = habitat.bottomY - f.zoneFactorY * habitat.span + f.localY;
        if (drawY < habitat.topY - 12 || drawY > habitat.bottomY + 4 || drawY < -24 || drawY > canvas.height + 24) {
          continue;
        }

        const upperEdgeFade = Math.min(1, Math.max(0, (drawY - habitat.topY) / 48));
        const pulse = prefersReducedMotion
          ? 0.75
          : 0.45 + 0.55 * Math.sin(timestamp * f.pulseSpeed * 0.08 + f.phase);
        const alpha = f.opacity * visibility * pulse * upperEdgeFade;
        if (alpha <= 0.01) continue;

        const glowRgb: RgbTuple = f.warm ? [253, 224, 71] : [190, 242, 100];

        ctx.beginPath();
        ctx.fillStyle = rgbCss(glowRgb, alpha * 0.22);
        ctx.arc(drawX, drawY, f.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = rgbCss(glowRgb, alpha);
        ctx.arc(drawX, drawY, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderFrame = (timestamp: number, advance = true) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let dt = 0;
      if (advance && !prefersReducedMotion) {
        dt = lastTimestamp === null ? 1 : Math.min(Math.max((timestamp - lastTimestamp) / (1000 / 60), 0), 3);
        lastTimestamp = timestamp;
      }

      const targetPreset = SEASON_VISUALS[seasonRef.current];
      const weatherTarget = resolveWeatherSkyTarget(targetPreset, seasonRef.current, liveWeatherRef.current);
      const targetNight = isDarkRef.current ? 1 : 0;
      const targetDay = isDarkRef.current ? 0 : 1;

      if (prefersReducedMotion) {
        nightFactor = targetNight;
        dayFactor = targetDay;
        stepSkyState(skyState, targetPreset, 1, weatherTarget);
      } else if (dt > 0) {
        const step = Math.min(1, 0.08 * dt);
        nightFactor += (targetNight - nightFactor) * step;
        dayFactor += (targetDay - dayFactor) * step;
        stepSkyState(skyState, targetPreset, step, weatherTarget);
        pinwheelAngle = (pinwheelAngle + dt * (0.042 + skyState.windBoost * 0.068)) % (Math.PI * 2);
      }

      // Update accumulated seasonal water pool level & resolve footer horizon geometry early
      if (prefersReducedMotion) {
        waterFillRatio = weatherTarget.rainIntensity > 0.35 ? 0.78 : 0;
      } else if (dt > 0) {
        if (skyState.rainIntensity > 0.35) {
          waterFillRatio = Math.min(1, Math.max(waterFillRatio, 0.72) + 0.0005 * dt);
        } else {
          waterFillRatio = Math.max(0, waterFillRatio - 0.008 * dt);
        }
      }

      const waterGeo = getFooterWaterGeometry();
      const footerApproaching = waterGeo.bottomY > 0 && waterGeo.bottomY <= canvas.height + 160;
      const starHorizonY = footerApproaching
        ? Math.min(canvas.height * 0.72, waterGeo.bottomY - 82)
        : canvas.height * 0.78;
      const cloudHorizonY = footerApproaching
        ? Math.min(canvas.height * 0.68, waterGeo.bottomY - 125)
        : canvas.height * 0.74;

      // Layer 1: Unified Sky Gradient (Day <-> Night + Season)
      const topRgb = mixRgb(skyState.daySkyTop, skyState.nightSkyTop, nightFactor);
      const bottomRgb = mixRgb(skyState.daySkyBottom, skyState.nightSkyBottom, nightFactor);
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      skyGradient.addColorStop(0, rgbCss(topRgb));
      skyGradient.addColorStop(1, rgbCss(bottomRgb));
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Rainy / thunderstorm soft distant lightning glow inside Cumulonimbus / storm sky
      if (skyState.rainIntensity > 0.4 && weatherTarget.lightningMultiplier > 0 && !prefersReducedMotion && dt > 0) {
        if (cloudFlash <= 0.02 && Math.random() < 0.0014 * weatherTarget.lightningMultiplier * dt) {
          cloudFlash = 0.75 + Math.random() * 0.25;
          const stormCloud = clouds.find(
            (c) =>
              c.variant >= 4 &&
              c.visibility > 0.4 &&
              c.x + c.width * 0.8 > 0 &&
              c.x + c.width * 0.2 < canvas.width
          );
          if (stormCloud && canvas.width > 0 && canvas.height > 0) {
            flashNormX = Math.min(0.9, Math.max(0.1, (stormCloud.x + stormCloud.width * 0.5) / canvas.width));
            flashNormY = Math.min(0.45, Math.max(0.08, (stormCloud.y + stormCloud.height * 0.45) / canvas.height));
          } else {
            flashNormX = 0.18 + Math.random() * 0.64;
            flashNormY = 0.08 + Math.random() * 0.24;
          }
        }
        cloudFlash *= Math.pow(0.89, dt);
        if (cloudFlash < 0.005) cloudFlash = 0;
      } else {
        cloudFlash = 0;
      }

      if (cloudFlash > 0.01) {
        const fx = flashNormX * canvas.width;
        const fy = flashNormY * canvas.height;
        const flashRadius = Math.max(canvas.width, canvas.height) * 0.78;
        const peakAlpha = cloudFlash * lerp(0.08, 0.14, nightFactor);
        const flashGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, flashRadius);
        flashGrad.addColorStop(0, `rgba(219, 234, 254, ${peakAlpha.toFixed(3)})`);
        flashGrad.addColorStop(0.35, `rgba(219, 234, 254, ${(peakAlpha * 0.45).toFixed(3)})`);
        flashGrad.addColorStop(0.72, `rgba(219, 234, 254, ${(peakAlpha * 0.12).toFixed(3)})`);
        flashGrad.addColorStop(1, 'rgba(219, 234, 254, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Layer 2: Wide Atmospheric Moon Glow + Crescent Moon + Stars + Shooting Stars (when Night)
      if (nightFactor > 0.01) {
        const docMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const moonPos = computeMoonPosition({
          width: canvas.width,
          height: canvas.height,
          scrollY,
          maxScrollY: docMaxScroll,
          timestamp,
          prefersReducedMotion,
          wibHourFloat: getWibHourFloat(),
        });
        const moonX = moonPos.x;
        const moonY = moonPos.y;
        const moonHaloAlpha = nightFactor * skyState.moonAlpha;
        if (moonHaloAlpha > 0.005) {
          const moonRadius = Math.max(220, Math.min(canvas.width, canvas.height) * 0.36);
          const moonGrad = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonRadius);
          moonGrad.addColorStop(0, rgbCss(skyState.moonTintRgb, moonHaloAlpha * 0.58));
          moonGrad.addColorStop(0.24, rgbCss(skyState.moonTintRgb, moonHaloAlpha * 0.32));
          moonGrad.addColorStop(0.52, rgbCss(skyState.moonTintRgb, moonHaloAlpha * 0.11));
          moonGrad.addColorStop(0.78, rgbCss(skyState.moonTintRgb, moonHaloAlpha * 0.03));
          moonGrad.addColorStop(1, rgbCss(skyState.moonTintRgb, 0));
          ctx.fillStyle = moonGrad;
          ctx.fillRect(moonX - moonRadius, moonY - moonRadius, moonRadius * 2, moonRadius * 2);
        }

        if (moonSprite && skyState.starVisibility > 0.24 && skyState.moonAlpha > 0.14) {
          const orbAlpha = nightFactor * Math.min(0.82, 0.18 + skyState.starVisibility * 0.64);
          if (orbAlpha > 0.02) {
            ctx.save();
            ctx.globalAlpha = orbAlpha;
            ctx.translate(moonX, moonY);
            ctx.rotate(moonPos.angle);
            ctx.drawImage(moonSprite, -36, -36, 72, 72);
            ctx.restore();
          }
        }

        const starMultiplier = nightFactor * skyState.starVisibility;
        if (starMultiplier > 0.01) {
          const starFadeStart = starHorizonY * 0.52;
          const starFadeRange = Math.max(40, starHorizonY - starFadeStart);

          for (let i = 0; i < stars.length; i++) {
            const star = stars[i]!;
            const parallaxOffset = scrollY * (star.size * 0.12);
            let drawY = (star.y - parallaxOffset) % canvas.height;
            if (drawY < 0) drawY += canvas.height;

            // Fade stars cleanly into atmospheric horizon haze above the ground / footer
            const horizonFade =
              drawY >= starHorizonY
                ? 0
                : drawY <= starFadeStart
                  ? 1
                  : 1 - (drawY - starFadeStart) / starFadeRange;

            // Thin out stars progressively under partial clouds instead of dimming all stars uniformly
            const starThreshold = (i + 0.5) / stars.length;
            const individualStarScale =
              skyState.starVisibility >= 0.99
                ? 1
                : skyState.starVisibility <= starThreshold - 0.12
                  ? 0
                  : Math.min(1, (skyState.starVisibility - (starThreshold - 0.12)) / 0.12);

            if (horizonFade > 0.01 && individualStarScale > 0.01) {
              const currentOpacity =
                star.opacity *
                starMultiplier *
                individualStarScale *
                horizonFade *
                (prefersReducedMotion ? 0.85 : 0.6 + Math.sin(timestamp * star.twinkleSpeed * 0.1) * 0.4);
              const currentHue = (star.hue + (prefersReducedMotion ? 0 : timestamp * 0.03)) % 360;

              ctx.beginPath();
              ctx.arc(star.x, drawY, star.size, 0, Math.PI * 2);
              ctx.fillStyle = `hsla(${currentHue}, 80%, 90%, ${currentOpacity})`;
              ctx.fill();
            }

            if (!prefersReducedMotion && dt > 0) {
              star.x += star.speedX * dt;
              star.y += star.speedY * dt;
              if (star.x < 0) star.x = canvas.width;
              if (star.x > canvas.width) star.x = 0;
              if (star.y < 0) star.y = canvas.height;
              if (star.y > canvas.height) star.y = 0;
            }
          }
        }

        if (
          !prefersReducedMotion &&
          dt > 0 &&
          nightFactor > 0.75 &&
          targetPreset.shootingStarRate > 0 &&
          skyState.starVisibility > 0.35
        ) {
          if (Math.random() < targetPreset.shootingStarRate * dt) spawnShootingStar();
          for (let index = shootingStars.length - 1; index >= 0; index--) {
            const ss = shootingStars[index]!;
            const endX = ss.x - Math.cos(ss.angle) * ss.trailLength;
            const endY = ss.y - Math.sin(ss.angle) * ss.trailLength;

            const meteorFade = ss.y >= starHorizonY ? 0 : Math.min(1, (starHorizonY - ss.y) / 90);
            const grad = ctx.createLinearGradient(ss.x, ss.y, endX, endY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${ss.opacity * nightFactor * meteorFade})`);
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

            if (ss.opacity <= 0 || ss.x < -200 || ss.y > starHorizonY) {
              shootingStars.splice(index, 1);
            }
          }
        }
      }

      // Layer 3: Unified Volumetric Clouds (Always rendered in upper/mid sky, never sinking to grass)
      const activeCloudLimit = Math.round(skyState.cloudCount);
      const cloudPalette = computeCloudPalette({
        dayCloudRgb: skyState.dayCloudRgb,
        daySkyTop: skyState.daySkyTop,
        nightCloudRgb: skyState.nightCloudRgb,
        nightSkyBottom: skyState.nightSkyBottom,
        nightCloudRimRgb: skyState.nightCloudRimRgb,
        nightFactor,
      });
      const tintedCloudSprites = cloudCache
        ? ensureVolumetricCloudSprites(cloudCache, cloudPalette)
        : [];

      for (let i = 0; i < clouds.length; i++) {
        const cloud = clouds[i]!;
        const targetVis = i < activeCloudLimit ? 1 : 0;
        if (prefersReducedMotion) {
          cloud.visibility = targetVis;
        } else if (dt > 0) {
          cloud.visibility = lerp(cloud.visibility, targetVis, Math.min(1, 0.06 * dt));
        }

        if (cloud.depth < 0.65) {
          drawUnifiedCloud(cloud, scrollY, tintedCloudSprites, cloudHorizonY);
        }
      }

      for (let i = 0; i < clouds.length; i++) {
        const cloud = clouds[i]!;
        if (cloud.depth >= 0.65) {
          drawUnifiedCloud(cloud, scrollY, tintedCloudSprites, cloudHorizonY);
        }

        if (!prefersReducedMotion && dt > 0) {
          cloud.x += cloud.speedX * skyState.cloudSpeedScale * dt;
          if (cloud.x > canvas.width + 60) {
            cloud.x = -cloud.width - 60;
          }
        }
      }

      // Layer 4: Atmospheric Fog & Seasonal Particles / Dynamic Footer Ground Layer
      drawFogLayer(skyState.fogIntensity, timestamp);
      drawSeasonalFooterEffects(dt, timestamp, waterGeo.bottomY);
      drawPooledWater(timestamp, waterGeo.bottomY, waterGeo.surfaceY, waterGeo.poolHeight);
      drawRainLayer(dt, skyState.rainIntensity, waterGeo);
      drawFirefliesLayer(dt, timestamp, skyState.fireflyIntensity);

      // Layer 5: Daytime Birds (only Day & non-rainy/non-windy conditions)
      if (
        advance &&
        !prefersReducedMotion &&
        dt > 0 &&
        !isDarkRef.current &&
        dayFactor > 0.5 &&
        weatherTarget.showBirds &&
        Math.random() < 0.0025 * dt
      ) {
        spawnBird();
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
        for (let i = 0; i < stars.length; i++) {
          stars[i]!.x *= scaleX;
          stars[i]!.y *= scaleY;
        }
        for (let i = 0; i < clouds.length; i++) {
          clouds[i]!.x *= scaleX;
          clouds[i]!.y *= scaleY;
        }
        for (let i = 0; i < rainDrops.length; i++) {
          rainDrops[i]!.x *= scaleX;
          rainDrops[i]!.y *= scaleY;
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
      cloudCache = null;
      moonSprite = null;
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const hideBirds =
    isDark || !resolveWeatherSkyTarget(SEASON_VISUALS[season], season, liveWeather).showBirds;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 -z-20 w-full h-full pointer-events-none transition-opacity duration-1000"
        style={{ backgroundColor: 'var(--sky-bg-bottom)' }}
      />
      {birds.map((bird) => (
        <Bird
          key={bird.id}
          {...bird}
          hidden={hideBirds}
          onComplete={(id) => setBirds((prev) => prev.filter((b) => b.id !== id))}
        />
      ))}
    </>
  );
};

export default DualSkyBackground;
