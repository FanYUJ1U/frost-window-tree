import './styles/main.css';
import { musicBoxAudio } from './audio/musicBoxAudio';
import { FrostCanvasController } from './core/frostCanvas';
import { buildShareUrl, isGiftLinkMode, parseUrlGift, type GiftState } from './core/shareState';
import { AuroraTreeEngine } from './engine/auroraTreeEngine';

class FrostWindowApp {
  private root: HTMLElement;
  private bgCanvas: HTMLCanvasElement;
  private frostCanvas: HTMLCanvasElement;
  private promptLayer: HTMLElement;
  private topControls: HTMLElement;
  private greetingEl: HTMLElement;
  private musicBtn: HTMLButtonElement;
  private replayBtn: HTMLButtonElement;

  private engine: AuroraTreeEngine;
  private frost: FrostCanvasController;
  private gift: GiftState | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.gift = parseUrlGift();

    const canShowShare = import.meta.env.DEV && !isGiftLinkMode() && !this.gift;
    const devShareHtml = canShowShare
      ? `<button type="button" class="dev-share-pill" data-action="share">✦ 送给朋友</button>`
      : '';

    this.root.innerHTML = `
      <div class="frost-app">
        <canvas class="aurora-bg-canvas"></canvas>
        <canvas class="frost-glass-canvas"></canvas>

        <div class="frost-prompt-layer" role="button" tabindex="0" aria-label="轻触任意处推开冬夜窗霜">
          <div class="frost-prompt-title">窗外正在下雪，这一晚的星光为你亮起</div>
          <div class="frost-prompt-hint">轻触任意处</div>
        </div>

        <div class="top-controls is-hidden">
          ${devShareHtml}
          <button type="button" class="icon-btn is-active" data-action="music" aria-label="音乐开关" title="音乐">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3"/>
              <circle cx="18" cy="16" r="3"/>
            </svg>
          </button>
          <button type="button" class="icon-btn" data-action="replay" aria-label="重结窗霜" title="重结窗霜">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17"/>
            </svg>
          </button>
        </div>

        <div class="editorial-greeting" aria-live="polite">
          <h1 class="editorial-title">
            <span>Merry</span>
            <span>Christmas</span>
          </h1>
          <p class="editorial-sub"></p>
          <p class="editorial-dedication" hidden></p>
        </div>
      </div>
    `;

    this.bgCanvas = this.root.querySelector('.aurora-bg-canvas')!;
    this.frostCanvas = this.root.querySelector('.frost-glass-canvas')!;
    this.promptLayer = this.root.querySelector('.frost-prompt-layer')!;
    this.topControls = this.root.querySelector('.top-controls')!;
    this.greetingEl = this.root.querySelector('.editorial-greeting')!;
    this.musicBtn = this.root.querySelector('[data-action="music"]')!;
    this.replayBtn = this.root.querySelector('[data-action="replay"]')!;

    this.engine = new AuroraTreeEngine(this.bgCanvas, {
      onRevealComplete: () => {
        this.greetingEl.classList.add('is-visible');
      },
    });
    this.frost = new FrostCanvasController(this.frostCanvas);

    this.applyGiftCopy();
    this.handleResize();
    this.bindEvents();

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.engine.update(dt, now);
      this.engine.render(now);
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.engine.resize(w, h, dpr);
    this.frost.resize(w, h, dpr);
  }

  private applyGiftCopy(): void {
    const subEl = this.root.querySelector<HTMLElement>('.editorial-sub')!;
    const dedEl = this.root.querySelector<HTMLElement>('.editorial-dedication')!;

    if (this.gift && (this.gift.message || this.gift.recipient || this.gift.sender)) {
      subEl.textContent = this.gift.message || '愿今夜的星光与落雪，皆落入你怀中';
      const meta: string[] = [];
      if (this.gift.recipient) meta.push(`To ${this.gift.recipient}`);
      if (this.gift.sender) meta.push(`From ${this.gift.sender}`);
      if (meta.length > 0) {
        dedEl.hidden = false;
        dedEl.textContent = meta.join(' · ');
      } else {
        dedEl.hidden = true;
      }
    } else {
      subEl.textContent = '愿今夜的星光与落雪，皆落入你怀中';
      dedEl.hidden = true;
    }
  }

  private enterTreeScene(): void {
    if (this.frost.isOpened()) return;
    musicBoxAudio.unlock();
    musicBoxAudio.playSparkle();
    this.frost.open();
    this.promptLayer.classList.add('is-hidden');
    this.topControls.classList.remove('is-hidden');
    this.greetingEl.classList.remove('is-visible');
    this.engine.startSpiralReveal();
  }

  private resetToFrost(): void {
    musicBoxAudio.unlock();
    this.greetingEl.classList.remove('is-visible');
    this.topControls.classList.add('is-hidden');
    this.promptLayer.classList.remove('is-hidden');
    this.frost.reset();
    this.engine.resetToMist();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());

    // Click or tap anywhere on frosted screen enters the spiral Christmas tree
    const onEnterClick = () => this.enterTreeScene();
    this.promptLayer.addEventListener('click', onEnterClick);
    this.frostCanvas.addEventListener('click', onEnterClick);
    this.promptLayer.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.enterTreeScene();
      }
    });

    // Music toggle
    this.musicBtn.addEventListener('click', () => {
      musicBoxAudio.unlock();
      const next = !musicBoxAudio.isMusicEnabled();
      musicBoxAudio.setMusicEnabled(next);
      this.musicBtn.classList.toggle('is-active', next);
      this.musicBtn.setAttribute('title', next ? '关闭音乐' : '开启音乐');
    });

    // Replay / refrost
    this.replayBtn.addEventListener('click', () => this.resetToFrost());

    // Dev-only local share button
    if (import.meta.env.DEV) {
      this.root.querySelector('[data-action="share"]')?.addEventListener('click', () => {
        musicBoxAudio.unlock();
        this.openShareModal();
      });
    }

    window.addEventListener('hashchange', () => {
      this.gift = parseUrlGift();
      this.applyGiftCopy();
      if (isGiftLinkMode()) {
        this.root.querySelector('[data-action="share"]')?.remove();
        document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
      }
    });
  }

  private openShareModal(): void {
    if (!import.meta.env.DEV || isGiftLinkMode()) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-label="生成专属礼物链接">
        <div class="modal-head">
          <div class="modal-title">把这棵冬夜圣诞树送给朋友</div>
          <button type="button" class="modal-close" aria-label="关闭">✕</button>
        </div>
        <div class="field-group">
          <label class="field-label" for="share-recipient">收礼人（To）</label>
          <input id="share-recipient" class="field-input" maxlength="24" placeholder="例如：小鹿" value="${this.escapeAttr(this.gift?.recipient ?? '')}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="share-sender">落款（From）</label>
          <input id="share-sender" class="field-input" maxlength="24" placeholder="例如：你的名字" value="${this.escapeAttr(this.gift?.sender ?? '')}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="share-message">冬夜寄语</label>
          <textarea id="share-message" class="field-textarea" maxlength="160" placeholder="写一句想在冬夜送给对方的话…">${this.escapeHtml(this.gift?.message ?? '愿今夜的星光与落雪，皆落入你怀中')}</textarea>
        </div>
        <button type="button" class="primary-btn" id="gen-gift-url">生成并复制专属链接</button>
        <div class="share-result-box" id="gift-url-box" hidden></div>
      </div>
    `;

    const close = () => backdrop.remove();
    backdrop.querySelector('.modal-close')?.addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    const genBtn = backdrop.querySelector<HTMLButtonElement>('#gen-gift-url')!;
    const box = backdrop.querySelector<HTMLElement>('#gift-url-box')!;

    genBtn.addEventListener('click', async () => {
      const recipient = (backdrop.querySelector<HTMLInputElement>('#share-recipient')?.value ?? '').trim();
      const sender = (backdrop.querySelector<HTMLInputElement>('#share-sender')?.value ?? '').trim();
      const message = (backdrop.querySelector<HTMLTextAreaElement>('#share-message')?.value ?? '').trim();

      const giftState: GiftState = { recipient, sender, message };
      const url = buildShareUrl(giftState);
      this.gift = giftState;
      this.applyGiftCopy();

      box.hidden = false;
      box.textContent = url;
      try {
        await navigator.clipboard.writeText(url);
        genBtn.textContent = '已复制专属链接 ✓';
      } catch {
        genBtn.textContent = '链接已生成（请复制下方网址）';
      }
      musicBoxAudio.playSparkle();
    });

    document.body.appendChild(backdrop);
  }

  private escapeHtml(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  private escapeAttr(str: string): string {
    return this.escapeHtml(str).replace(/"/g, '&quot;');
  }
}

const root = document.getElementById('app');
if (root) {
  new FrostWindowApp(root);
}
