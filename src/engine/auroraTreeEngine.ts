import { MELODIES, MELODY_ORDER, PENTATONIC_CHIMES, musicBoxAudio } from '../audio/musicBoxAudio';

interface TreeParticle {
  t: number;
  angle: number;
  radiusFactor: number;
  yJitter: number;
  size: number;
  hue: 'white' | 'cyan' | 'mint' | 'gold';
  phase: number;
}

interface JewelOrnament {
  t: number;
  angle: number;
  color: string;
  glowRgb: string;
  freq: number;
  pulse: number;
  lastHitAt: number;
  screenX: number;
  screenY: number;
  screenR: number;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  depth: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface RippleRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

interface FloatingGlint {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  glyph: string;
}

const JEWEL_PALETTE = [
  { color: '#FFE5A3', glowRgb: '255, 229, 163' },
  { color: '#F3A85A', glowRgb: '243, 168, 90' },
  { color: '#DCF3FF', glowRgb: '220, 243, 255' },
  { color: '#EB6E80', glowRgb: '235, 110, 128' },
];

export interface AuroraEngineCallbacks {
  onRevealComplete?: () => void;
}

export class AuroraTreeEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: AuroraEngineCallbacks;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Reveal state: before opening, tree sits softly formed behind frosted glass; on open, draws from 0..1
  private revealed = false;
  private revealCompleted = false;
  private drawProgress = 1;

  // 3D rotation & inertia
  private treeYaw = 0;
  private yawVelocity = 0;
  private pitchTilt = 0;
  private targetPitch = 0;
  private isDraggingTree = false;
  private lastDragX = 0;

  // Continuous looping music box
  private autoPlayActive = false;
  private melodyTrackIdx = 0;
  private melodyNoteIdx = 0;
  private noteRemaining = 0.35;

  // Scene entities
  private bgStars: BgStar[] = [];
  private shootingStars: ShootingStar[] = [];
  private nextMeteorIn = 4.5;
  private treeParticles: TreeParticle[] = [];
  private ornaments: JewelOrnament[] = [];
  private snowFlakes: SnowFlake[] = [];
  private sparks: SparkParticle[] = [];
  private ripples: RippleRing[] = [];
  private glints: FloatingGlint[] = [];

  private cleanups: Array<() => void> = [];

  constructor(canvas: HTMLCanvasElement, callbacks: AuroraEngineCallbacks = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to initialize 2D aurora canvas context');
    this.ctx = ctx;
    this.callbacks = callbacks;

    this.initEntities();
    this.bindEvents();
  }

  resize(width: number, height: number, dpr: number): void {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
  }

  startSpiralReveal(): void {
    this.revealed = true;
    this.revealCompleted = false;
    this.drawProgress = 0;
    this.autoPlayActive = true;
    this.noteRemaining = 0.4;
  }

  resetToMist(): void {
    this.revealed = false;
    this.revealCompleted = false;
    this.drawProgress = 1;
    this.autoPlayActive = false;
  }

  update(dt: number, now: number): void {
    // Spiral animation (~3.9 seconds)
    if (this.revealed && this.drawProgress < 1) {
      this.drawProgress = Math.min(1, this.drawProgress + dt * 0.26);
      if (this.drawProgress >= 0.88 && !this.revealCompleted) {
        this.revealCompleted = true;
        this.callbacks.onRevealComplete?.();
      }
    }

    // Gentle tree rotation & drag inertia
    if (!this.isDraggingTree) {
      this.treeYaw += dt * 0.16;
      if (Math.abs(this.yawVelocity) > 0.001) {
        this.treeYaw += this.yawVelocity * dt;
        this.yawVelocity *= Math.pow(0.08, dt);
      }
    }
    this.pitchTilt += (this.targetPitch - this.pitchTilt) * Math.min(1, dt * 5.5);

    // Continuous calm music-box autoplay cycle
    if (this.autoPlayActive && musicBoxAudio.isMusicEnabled() && this.drawProgress > 0.25) {
      this.noteRemaining -= dt;
      if (this.noteRemaining <= 0) {
        const trackId = MELODY_ORDER[this.melodyTrackIdx % MELODY_ORDER.length];
        const track = MELODIES[trackId];
        const note = track.notes[this.melodyNoteIdx];
        this.melodyNoteIdx += 1;
        if (this.melodyNoteIdx >= track.notes.length) {
          this.melodyNoteIdx = 0;
          this.melodyTrackIdx = (this.melodyTrackIdx + 1) % MELODY_ORDER.length;
        }
        const beatSec = 60 / track.bpm;
        this.noteRemaining = note.beats * beatSec;

        if (note.bass) {
          musicBoxAudio.playBassPad(note.bass, Math.max(1.8, this.noteRemaining * 2.1));
        }
        if (note.freq > 0) {
          const pan = Math.sin(this.melodyNoteIdx * 0.65) * 0.28;
          musicBoxAudio.playNote(note.freq, 0.42, Math.min(2.4, this.noteRemaining * 1.5), pan);
          if (this.ornaments.length > 0) {
            const idx = Math.floor(((note.freq - 240) / 800) * this.ornaments.length);
            const orb = this.ornaments[Math.max(0, Math.min(this.ornaments.length - 1, idx))];
            orb.pulse = 1;
          }
        }
      }
    }

    // Shooting stars
    this.nextMeteorIn -= dt;
    if (this.nextMeteorIn <= 0) {
      this.nextMeteorIn = 5.5 + Math.random() * 5.0;
      this.shootingStars.push({
        x: (0.2 + Math.random() * 0.6) * this.width,
        y: (0.05 + Math.random() * 0.22) * this.height,
        vx: 340 + Math.random() * 190,
        vy: 105 + Math.random() * 90,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.28,
      });
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i -= 1) {
      const m = this.shootingStars[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) this.shootingStars.splice(i, 1);
    }

    // 3-depth snowfall
    for (const s of this.snowFlakes) {
      s.y += s.vy * dt;
      s.x += (s.vx + Math.sin(now * 0.00075 + s.phase) * 0.006 * s.depth) * dt;
      if (s.y > 1.02) {
        s.y = -0.02;
        s.x = Math.random();
      }
      if (s.x < -0.02) s.x = 1.02;
      if (s.x > 1.02) s.x = -0.02;
    }

    for (const o of this.ornaments) {
      if (o.pulse > 0) o.pulse = Math.max(0, o.pulse - dt * 1.45);
    }

    for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
      const p = this.sparks[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 26 * dt;
      if (p.life >= p.maxLife) this.sparks.splice(i, 1);
    }

    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const r = this.ripples[i];
      r.r += (r.maxR - r.r) * dt * 5.2;
      r.alpha -= dt * 1.45;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }

    for (let i = this.glints.length - 1; i >= 0; i -= 1) {
      const g = this.glints[i];
      g.life += dt;
      g.y += g.vy * dt;
      if (g.life >= g.maxLife) this.glints.splice(i, 1);
    }
  }

  render(now: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const horizonY = w < 880 ? h * 0.85 : h * 0.79;
    const treeBaseY = horizonY - 6;
    const treeHeight = w < 880 ? Math.min(h * 0.51, 450) : Math.min(h * 0.68, 650);
    const treeMaxRadius = w < 880 ? Math.min(w * 0.35, treeHeight * 0.45) : Math.min(w * 0.23, treeHeight * 0.43);
    const centerX = w >= 880 ? w * 0.59 : w * 0.5;
    const progress = this.drawProgress;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Deep Polar Midnight Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#02060D');
    skyGrad.addColorStop(0.55, '#05101A');
    skyGrad.addColorStop(1, '#0F2532');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY);

    // 2. Twinkling Polar Stars
    for (const s of this.bgStars) {
      const alpha = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(now * 0.0014 * s.speed + s.phase));
      ctx.fillStyle = `rgba(236, 245, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Shooting Stars
    for (const m of this.shootingStars) {
      const a = Math.sin((m.life / m.maxLife) * Math.PI);
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.2, m.y - m.vy * 0.2);
      grad.addColorStop(0, `rgba(255, 252, 235, ${a})`);
      grad.addColorStop(1, 'rgba(255, 252, 235, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 0.2, m.y - m.vy * 0.2);
      ctx.stroke();
    }

    // 4. Silky Continuous Aurora Curtains (NO circles/dots/stripes)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.drawSilkAuroraCurtain(ctx, w, horizonY, now, 0.0, 0.14, 0.42, [59, 232, 198], [66, 180, 230], 0.22);
    this.drawSilkAuroraCurtain(ctx, w, horizonY, now, 2.3, 0.22, 0.44, [66, 180, 230], [176, 114, 242], 0.17);
    this.drawSilkAuroraCurtain(ctx, w, horizonY, now, 4.4, 0.08, 0.36, [176, 114, 242], [59, 232, 198], 0.13);
    ctx.restore();

    // Soft Horizon Atmospheric Glow
    const horizonGlow = ctx.createLinearGradient(0, horizonY - 120, 0, horizonY);
    horizonGlow.addColorStop(0, 'rgba(18, 52, 68, 0)');
    horizonGlow.addColorStop(1, 'rgba(32, 92, 108, 0.26)');
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, horizonY - 120, w, 120);

    // 5. Layered Distant Mountain Silhouettes
    this.drawMountains(ctx, w, horizonY);

    // 6. Dark Obsidian Mirror Ice Lake
    const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    lakeGrad.addColorStop(0, '#0A1A26');
    lakeGrad.addColorStop(0.55, '#050F18');
    lakeGrad.addColorStop(1, '#02060C');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Reflected Aurora Shimmer across the Lake
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lakeRef = ctx.createLinearGradient(0, horizonY, 0, h);
    lakeRef.addColorStop(0, 'rgba(59, 232, 198, 0.085)');
    lakeRef.addColorStop(0.45, 'rgba(176, 114, 242, 0.04)');
    lakeRef.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lakeRef;
    ctx.fillRect(0, horizonY, w, h - horizonY);
    ctx.restore();

    // Gentle Concentric Ice Ripples around Tree Base
    for (let idx = 0; idx < 4; idx += 1) {
      const phase = (now * 0.00028 + idx * 0.25) % 1;
      const rx = treeMaxRadius * (0.42 + phase * 1.2);
      const ry = rx * 0.15;
      ctx.strokeStyle = `rgba(210, 238, 252, ${(1 - phase) * 0.18})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(centerX, treeBaseY + 10, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. 3D Projection Helper
    const projectPoint = (t: number, angle: number, radiusFactor: number, yJitter = 0) => {
      const a = angle + this.treeYaw;
      const r = (1 - t) * treeMaxRadius * radiusFactor;
      const x3d = Math.cos(a) * r;
      const z3d = Math.sin(a) * r;
      const persp = 1 / (1 + z3d / 920);
      const x = centerX + x3d * persp;
      const y = treeBaseY - (t + yJitter) * treeHeight + z3d * (0.072 + this.pitchTilt * 0.045);
      return { x, y, z: z3d, persp };
    };

    // Warm Champagne Inner Core Aura
    if (progress > 0.12) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreGlow = ctx.createRadialGradient(
        centerX,
        treeBaseY - treeHeight * 0.42,
        10,
        centerX,
        treeBaseY - treeHeight * 0.42,
        treeHeight * 0.52,
      );
      coreGlow.addColorStop(0, 'rgba(247, 200, 115, 0.15)');
      coreGlow.addColorStop(0.55, 'rgba(92, 229, 200, 0.05)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(centerX, treeBaseY - treeHeight * 0.42, treeHeight * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Mirror Ice-Lake Tree Reflection
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.treeParticles.length; i += 4) {
      const p = this.treeParticles[i];
      if (p.t > progress) continue;
      const pt = projectPoint(p.t, p.angle, p.radiusFactor, p.yJitter);
      const dy = treeBaseY - pt.y;
      const waveX = Math.sin(now * 0.0024 + p.phase + dy * 0.038) * 3.0;
      const refY = treeBaseY + 14 + dy * 0.46 + Math.cos(now * 0.0022 + p.phase) * 1.8;
      if (refY > h) continue;
      ctx.fillStyle = p.hue === 'gold' ? 'rgba(247, 200, 115, 0.1)' : 'rgba(130, 226, 248, 0.08)';
      ctx.fillRect(pt.x + waveX, refY, p.size, p.size);
    }

    // 9. 4,200 Sculpted Micro-Particles
    for (const p of this.treeParticles) {
      if (p.t > progress) continue;
      const pt = projectPoint(p.t, p.angle, p.radiusFactor, p.yJitter);
      const twinkle = 0.45 + 0.55 * Math.sin(now * 0.0026 + p.phase);
      const depthAlpha = Math.max(0.2, Math.min(1, (pt.persp - 0.72) * 2.2));
      const alpha = twinkle * depthAlpha * 0.9;

      if (p.hue === 'white') ctx.fillStyle = `rgba(242, 249, 255, ${alpha.toFixed(2)})`;
      else if (p.hue === 'cyan') ctx.fillStyle = `rgba(128, 226, 248, ${alpha.toFixed(2)})`;
      else if (p.hue === 'mint') ctx.fillStyle = `rgba(88, 226, 198, ${alpha.toFixed(2)})`;
      else ctx.fillStyle = `rgba(250, 208, 125, ${alpha.toFixed(2)})`;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.size * pt.persp, 0, Math.PI * 2);
      ctx.fill();
    }

    // Double-Helix Silk Light Ribbons (high-density quadratic curve smoothing, zero polygon kinks)
    const drawHelixRibbon = (phaseOffset: number, strokeWidth: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      const steps = 960;
      let prevX = 0;
      let prevY = 0;
      for (let s = 0; s <= steps; s += 1) {
        const t = (s / steps) * progress;
        const pt = projectPoint(t, t * Math.PI * 2 * 11.5 + phaseOffset, 1.015);
        if (s === 0) {
          ctx.moveTo(pt.x, pt.y);
        } else {
          ctx.quadraticCurveTo(prevX, prevY, (prevX + pt.x) * 0.5, (prevY + pt.y) * 0.5);
        }
        prevX = pt.x;
        prevY = pt.y;
      }
      if (steps > 0) ctx.lineTo(prevX, prevY);
      ctx.stroke();
    };
    drawHelixRibbon(0, 4.2, 'rgba(255, 240, 200, 0.14)');
    drawHelixRibbon(0, 1.35, 'rgba(255, 248, 228, 0.52)');
    drawHelixRibbon(Math.PI, 1.0, 'rgba(130, 228, 250, 0.28)');
    ctx.restore();

    // 10. 8-Ray Crystal Diffraction Star Topper
    const starT = Math.min(1, progress);
    const starAngle = starT < 1 ? starT * Math.PI * 2 * 11.5 : 0;
    const starPt = projectPoint(starT, starAngle, starT < 1 ? 1.02 : 0);
    this.drawCrystalStar(
      ctx,
      starPt.x,
      starPt.y - 8,
      starT < 1 ? 14 : 19 + Math.sin(now * 0.0028) * 1.6,
      starT >= 1,
    );

    // 11. 24 Jewel-Like Micro-Ornaments (Crisp Specular Cores + Tight Halos)
    const sortedOrbs = [...this.ornaments]
      .filter((o) => o.t <= progress)
      .map((orb) => ({ orb, pt: projectPoint(orb.t, orb.angle, 0.96) }))
      .sort((a, b) => a.pt.z - b.pt.z);

    for (const { orb, pt } of sortedOrbs) {
      const coreR = 2.8 * pt.persp * (1 + orb.pulse * 0.75);
      orb.screenX = pt.x;
      orb.screenY = pt.y;
      orb.screenR = coreR * 1.6;

      const haloR = coreR * (3.6 + orb.pulse * 3.0);
      const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, haloR);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      g.addColorStop(0.24, `rgba(${orb.glowRgb}, ${0.7 + orb.pulse * 0.25})`);
      g.addColorStop(0.58, `rgba(${orb.glowRgb}, ${0.18 + orb.pulse * 0.35})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, coreR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 12. Ripples, Sparks & Note Glints
    for (const r of this.ripples) {
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const sp of this.sparks) {
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const gl of this.glints) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - gl.life / gl.maxLife);
      ctx.font = '15px "Cormorant Garamond", serif';
      ctx.fillStyle = gl.color;
      ctx.textAlign = 'center';
      ctx.fillText(gl.glyph, gl.x, gl.y);
      ctx.restore();
    }

    // 13. 3-Depth Snowfall
    for (const s of this.snowFlakes) {
      ctx.fillStyle = `rgba(235, 245, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Continuous silky aurora curtain drawn as smooth organic ribbon curves
   * with zero vertical scanlines or discrete circles.
   */
  private drawSilkAuroraCurtain(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    now: number,
    phaseOffset: number,
    yTopRatio: number,
    heightRatio: number,
    rgbTop: [number, number, number],
    rgbMid: [number, number, number],
    intensity: number,
  ): void {
    const t = now * 0.00028 + phaseOffset;
    const baseY = horizonY * yTopRatio;
    const maxCurtainH = horizonY * heightRatio;
    const step = 18;

    const topPts: Array<{ x: number; y: number }> = [];
    const botPts: Array<{ x: number; y: number }> = [];

    for (let x = -step; x <= w + step; x += step) {
      const nx = x / Math.max(1, w);
      const ridge =
        Math.sin(nx * 4.2 + t * 1.15) * 30 +
        Math.cos(nx * 7.8 - t * 0.82) * 16 +
        Math.sin(nx * 12.5 + t * 1.45) * 7;
      const topY = baseY + ridge;
      const localH = maxCurtainH * (0.72 + 0.28 * Math.cos(nx * 5.6 + t * 0.9));
      topPts.push({ x, y: topY });
      botPts.push({ x, y: topY + localH });
    }

    // Horizontal edge fade mask via linear gradient modulated with vertical curtain gradient
    const vGrad = ctx.createLinearGradient(0, baseY - 30, 0, baseY + maxCurtainH + 25);
    vGrad.addColorStop(0, `rgba(${rgbTop[0]}, ${rgbTop[1]}, ${rgbTop[2]}, 0)`);
    vGrad.addColorStop(0.24, `rgba(${rgbTop[0]}, ${rgbTop[1]}, ${rgbTop[2]}, ${(intensity * 0.92).toFixed(3)})`);
    vGrad.addColorStop(0.62, `rgba(${rgbMid[0]}, ${rgbMid[1]}, ${rgbMid[2]}, ${(intensity * 0.52).toFixed(3)})`);
    vGrad.addColorStop(1, `rgba(${rgbMid[0]}, ${rgbMid[1]}, ${rgbMid[2]}, 0)`);

    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i < topPts.length; i += 1) {
      const prev = topPts[i - 1];
      const cur = topPts[i];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
    }
    for (let i = botPts.length - 1; i >= 1; i -= 1) {
      const prev = botPts[i];
      const cur = botPts[i - 1];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
    }
    ctx.closePath();
    ctx.fill();
  }

  private drawMountains(ctx: CanvasRenderingContext2D, w: number, horizonY: number): void {
    ctx.fillStyle = '#091722';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    const farPeaks = [0, 0.12, 0.26, 0.42, 0.58, 0.74, 0.88, 1];
    const farH = [0.05, 0.12, 0.06, 0.14, 0.06, 0.13, 0.08, 0.04];
    for (let i = 0; i < farPeaks.length; i += 1) {
      ctx.lineTo(farPeaks[i] * w, horizonY - farH[i] * horizonY * 0.55);
    }
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#06111B';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    const nearPeaks = [0, 0.18, 0.34, 0.5, 0.66, 0.82, 0.94, 1];
    const nearH = [0.025, 0.075, 0.035, 0.07, 0.04, 0.085, 0.04, 0.02];
    for (let i = 0; i < nearPeaks.length; i += 1) {
      ctx.lineTo(nearPeaks[i] * w, horizonY - nearH[i] * horizonY * 0.48);
    }
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();
  }

  private drawCrystalStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    withRays: boolean,
  ): void {
    ctx.save();
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR * 3.6);
    halo.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
    halo.addColorStop(0.28, 'rgba(247, 200, 115, 0.42)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR * 3.6, 0, Math.PI * 2);
    ctx.fill();

    if (withRays) {
      // Primary horizontal & vertical diffraction spikes
      const rayLen = outerR * 3.1;
      const diagLen = outerR * 1.9;
      ctx.lineWidth = 1.3;
      const hGrad = ctx.createLinearGradient(cx - rayLen, cy, cx + rayLen, cy);
      hGrad.addColorStop(0, 'rgba(255, 248, 224, 0)');
      hGrad.addColorStop(0.5, 'rgba(255, 248, 224, 0.72)');
      hGrad.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.strokeStyle = hGrad;
      ctx.beginPath();
      ctx.moveTo(cx - rayLen, cy);
      ctx.lineTo(cx + rayLen, cy);
      ctx.stroke();

      const vGrad = ctx.createLinearGradient(cx, cy - rayLen, cx, cy + rayLen);
      vGrad.addColorStop(0, 'rgba(255, 248, 224, 0)');
      vGrad.addColorStop(0.5, 'rgba(255, 248, 224, 0.72)');
      vGrad.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.strokeStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(cx, cy - rayLen);
      ctx.lineTo(cx, cy + rayLen);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 244, 210, 0.28)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(cx - diagLen, cy - diagLen);
      ctx.lineTo(cx + diagLen, cy + diagLen);
      ctx.moveTo(cx - diagLen, cy + diagLen);
      ctx.lineTo(cx + diagLen, cy - diagLen);
      ctx.stroke();
    }

    ctx.fillStyle = '#FFF9E8';
    ctx.beginPath();
    const innerR = outerR * 0.38;
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private initEntities(): void {
    this.bgStars = Array.from({ length: 170 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.77,
      r: 0.5 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.9,
    }));

    // 4,200 sculpted micro-particles with organic pine-bough tier scallops
    this.treeParticles = [];
    const total = 4200;
    for (let i = 0; i < total; i += 1) {
      const t = Math.pow(i / total, 0.87);
      const turns = 11.5;
      const onRibbon = i % 4 === 0;
      const tierScallop = 0.92 + 0.1 * Math.sin(t * Math.PI * 10);
      const angle = onRibbon
        ? t * Math.PI * 2 * turns + (Math.random() - 0.5) * 0.2
        : Math.random() * Math.PI * 2;
      const radiusFactor = onRibbon
        ? 0.96 + Math.random() * 0.1
        : (0.24 + Math.random() * 0.78) * tierScallop;
      const hues: TreeParticle['hue'][] = ['white', 'cyan', 'mint', 'gold'];
      const hue = onRibbon ? (Math.random() < 0.65 ? 'white' : 'gold') : hues[i % hues.length];

      this.treeParticles.push({
        t,
        angle,
        radiusFactor,
        yJitter: (Math.random() - 0.5) * 0.02,
        size: onRibbon ? 1.15 + Math.random() * 1.45 : 0.7 + Math.random() * 1.15,
        hue,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 24 delicate jewel-like micro-ornaments
    this.ornaments = [];
    for (let i = 0; i < 24; i += 1) {
      const t = 0.11 + (i / 23) * 0.76;
      const angle = i * 2.39996;
      const pal = JEWEL_PALETTE[i % JEWEL_PALETTE.length];
      this.ornaments.push({
        t,
        angle,
        color: pal.color,
        glowRgb: pal.glowRgb,
        freq: PENTATONIC_CHIMES[i % PENTATONIC_CHIMES.length],
        pulse: 0,
        lastHitAt: 0,
        screenX: 0,
        screenY: 0,
        screenR: 0,
      });
    }

    this.snowFlakes = Array.from({ length: 135 }, (_, i) => {
      const depth = i % 3 === 0 ? 1.35 : i % 3 === 1 ? 0.9 : 0.55;
      return {
        x: Math.random(),
        y: Math.random(),
        r: (0.8 + Math.random() * 1.6) * depth,
        vy: (0.022 + Math.random() * 0.032) * depth,
        vx: (Math.random() - 0.5) * 0.012,
        alpha: 0.22 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2,
        depth,
      };
    });
  }

  private bindEvents(): void {
    const onDown = (e: PointerEvent) => {
      if (!this.revealed) return;
      musicBoxAudio.unlock();
      this.isDraggingTree = true;
      this.lastDragX = e.clientX;
      this.hitTestOrnaments(e.clientX, e.clientY, false);
    };

    const onMove = (e: PointerEvent) => {
      this.targetPitch = ((e.clientY / Math.max(1, this.height)) - 0.5) * 1.35;
      if (!this.revealed) return;

      if (this.isDraggingTree) {
        const dx = e.clientX - this.lastDragX;
        this.lastDragX = e.clientX;
        this.treeYaw += dx * 0.008;
        this.yawVelocity = dx * 0.34;
      }

      if (this.drawProgress > 0.35) {
        this.hitTestOrnaments(e.clientX, e.clientY, true);
      }
    };

    const onUp = () => {
      this.isDraggingTree = false;
    };

    this.canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    this.cleanups.push(() => {
      this.canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    });
  }

  private hitTestOrnaments(x: number, y: number, hoverOnly: boolean): void {
    const now = performance.now();
    for (const orb of this.ornaments) {
      const dist = Math.hypot(x - orb.screenX, y - orb.screenY);
      const hitR = Math.max(16, orb.screenR * 2.4);
      if (dist <= hitR && now - orb.lastHitAt > (hoverOnly ? 260 : 90)) {
        orb.lastHitAt = now;
        orb.pulse = 1;
        const pan = Math.max(-0.75, Math.min(0.75, (orb.screenX / Math.max(1, this.width) - 0.5) * 1.4));
        musicBoxAudio.playNote(orb.freq, 0.48, 2.0, pan);

        this.ripples.push({
          x: orb.screenX,
          y: orb.screenY,
          r: orb.screenR,
          maxR: orb.screenR + 30,
          alpha: 0.78,
          color: orb.color,
        });
        this.glints.push({
          x: orb.screenX,
          y: orb.screenY - 8,
          vy: -24,
          life: 0,
          maxLife: 0.85,
          color: orb.color,
          glyph: '♪',
        });
        for (let k = 0; k < 5; k += 1) {
          this.sparks.push({
            x: orb.screenX,
            y: orb.screenY,
            vx: (Math.random() - 0.5) * 44,
            vy: 10 + Math.random() * 40,
            life: 0,
            maxLife: 0.82,
            color: orb.color,
            size: 1.4 + Math.random() * 1.1,
          });
        }
      }
    }
  }

  dispose(): void {
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
  }
}
