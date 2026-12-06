export class FrostCanvasController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private opened = false;
  private grainPattern: CanvasPattern | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to initialize 2D frost canvas context');
    this.ctx = ctx;
    this.grainPattern = this.createIceGrainPattern();
  }

  resize(width: number, height: number, dpr: number): void {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    if (!this.opened) {
      this.paintOpticalFrost();
    }
  }

  isOpened(): boolean {
    return this.opened;
  }

  open(): void {
    if (this.opened) return;
    this.opened = true;
    this.canvas.classList.add('is-cleared');
  }

  reset(): void {
    this.opened = false;
    this.canvas.classList.remove('is-cleared');
    this.paintOpticalFrost();
  }

  private createIceGrainPattern(): CanvasPattern | null {
    const tile = document.createElement('canvas');
    tile.width = 160;
    tile.height = 160;
    const tctx = tile.getContext('2d');
    if (!tctx) return null;

    const img = tctx.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 230 + Math.floor(Math.random() * 25);
      img.data[i] = v;
      img.data[i + 1] = Math.min(255, v + 4);
      img.data[i + 2] = 255;
      img.data[i + 3] = Math.random() < 0.48 ? 16 : 5;
    }
    tctx.putImageData(img, 0, 0);

    // Subtle micro crystalline frost needles
    tctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    tctx.lineWidth = 0.6;
    for (let k = 0; k < 24; k += 1) {
      const x = Math.random() * 160;
      const y = Math.random() * 160;
      const a = Math.random() * Math.PI * 2;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
      tctx.stroke();
    }
    return this.ctx.createPattern(tile, 'repeat');
  }

  private paintOpticalFrost(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    // 1. Smooth icy condensation tint (paired with CSS backdrop-filter blur for real optical mist)
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      w * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78,
    );
    grad.addColorStop(0, 'rgba(175, 206, 228, 0.24)');
    grad.addColorStop(0.55, 'rgba(196, 222, 240, 0.42)');
    grad.addColorStop(1, 'rgba(218, 236, 248, 0.62)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Fine crystalline frost grain (no blotchy circles)
    if (this.grainPattern) {
      ctx.fillStyle = this.grainPattern;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Delicate botanical silver-white corner frost ferns
    ctx.strokeStyle = 'rgba(245, 251, 255, 0.36)';
    const drawFern = (x: number, y: number, angle: number, len: number, depth: number) => {
      if (depth <= 0 || len < 5) return;
      const nx = x + Math.cos(angle) * len;
      const ny = y + Math.sin(angle) * len;
      ctx.lineWidth = Math.max(0.45, depth * 0.32);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      drawFern(nx, ny, angle - 0.42, len * 0.67, depth - 1);
      drawFern(nx, ny, angle + 0.42, len * 0.67, depth - 1);
    };

    const corners = [
      { x: 0, y: 0, a: Math.PI * 0.25 },
      { x: w, y: 0, a: Math.PI * 0.75 },
      { x: 0, y: h, a: -Math.PI * 0.25 },
      { x: w, y: h, a: -Math.PI * 0.75 },
    ];
    for (const c of corners) {
      for (let j = -2; j <= 2; j += 1) {
        drawFern(c.x, c.y, c.a + j * 0.22, 68 - Math.abs(j) * 10, 5);
      }
    }

    // Subtle edge frost sprigs
    for (let i = 0; i < 20; i += 1) {
      const edge = i % 4;
      if (edge === 0) drawFern((0.12 + Math.random() * 0.76) * w, 0, Math.PI * 0.5 + (Math.random() - 0.5) * 0.4, 34, 4);
      if (edge === 1) drawFern((0.12 + Math.random() * 0.76) * w, h, -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4, 34, 4);
      if (edge === 2) drawFern(0, (0.15 + Math.random() * 0.7) * h, (Math.random() - 0.5) * 0.4, 32, 4);
      if (edge === 3) drawFern(w, (0.15 + Math.random() * 0.7) * h, Math.PI + (Math.random() - 0.5) * 0.4, 32, 4);
    }

    // 4. Delicate window frame edge bevel
    ctx.strokeStyle = 'rgba(11, 22, 32, 0.28)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.restore();
  }
}
