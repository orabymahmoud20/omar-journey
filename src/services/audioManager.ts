/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// 1. تعريف واجهة AndroidApp لدعم TypeScript بدون أخطاء تجميع
declare global {
  interface Window {
    AndroidApp?: {
      speakDescription?: (text: string) => void;
      stopSpeaking?: () => void;
    };
  }
}

export type SoundType =
  | 'correct'
  | 'wrong'
  | 'click'
  | 'sparkle'
  | 'fanfare'
  | 'lion'
  | 'bird'
  | 'train'
  | 'bell'
  | 'car'
  | 'water'
  | 'magicGate';

class AudioManager {
  private audioCtx: AudioContext | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.85;
  private isPlayingAudio: boolean = false;
  private listeners: Set<() => void> = new Set();
  private unlocked: boolean = false;
  // ملفات التعليق الصوتي الجاهزة (public/audio/manifest.json)
  private manifestPromise: Promise<Record<string, string>> | null = null;

  private loadManifest(): Promise<Record<string, string>> {
    if (this.manifestPromise) return this.manifestPromise;
    this.manifestPromise = fetch(`${import.meta.env.BASE_URL}audio/manifest.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: Record<string, string>) => {
        if (!m || Object.keys(m).length === 0) this.manifestPromise = null; // حاول تاني المرة الجاية
        return m || {};
      })
      .catch(() => {
        this.manifestPromise = null;
        return {} as Record<string, string>;
      });
    return this.manifestPromise;
  }

  public findAudioFile(manifest: Record<string, string>, text: string): string | null {
    if (!text || !manifest) return null;
    if (manifest[text]) return manifest[text];

    const norm = text.normalize('NFC').trim();
    for (const [key, file] of Object.entries(manifest)) {
      if (key.normalize('NFC').trim() === norm) return file;
    }

    const stripTashkeel = (s: string) =>
      s
        .normalize('NFC')
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const targetStripped = stripTashkeel(text);
    for (const [key, file] of Object.entries(manifest)) {
      if (stripTashkeel(key) === targetStripped) return file;
    }

    if (targetStripped.length >= 8) {
      for (const [key, file] of Object.entries(manifest)) {
        const keyStripped = stripTashkeel(key);
        if (keyStripped.length < 8) continue; // مفاتيح الحروف القصيرة ما تتطابقش جزئياً مع جمل تانية
        if (keyStripped.includes(targetStripped) || targetStripped.includes(keyStripped)) {
          return file;
        }
      }
    }

    return null;
  }

  // احتياطي: صوت المتصفح العربي فقط. لو الجهاز مفيهوش صوت عربي يسكت بدل ما ينطق بالإنجليزي
  private fallbackSpeak(text: string, finish: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) { finish(); return; }
    try {
      const synth = window.speechSynthesis;
      const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (!voice) { finish(); return; }
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.9;
      u.volume = this.volume;
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    } catch { finish(); }
  }

  // Background Music (BGM)
  private bgmGainNode: GainNode | null = null;
  private bgmFilterNode: BiquadFilterNode | null = null;
  private bgmBaseVolume: number = 0.25;
  private isBGMActive: boolean = false;
  private isBGMDucked: boolean = false;
  private bgmLoopTimeout: number | null = null;
  private bgmActiveNodes: OscillatorNode[] = [];

  // Speech & Narration Control (Python Flask Local API)
  private currentSpeechAudio: HTMLAudioElement | null = null;
  private speechToken: number = 0;
  private finishPrev: (() => void) | null = null;

  constructor() {
    this.installAutoUnlock();
  }

  // =========================================================================
  // فتح الصوت (Autoplay Policy Unlock)
  // =========================================================================

  private installAutoUnlock() {
    if (typeof document === 'undefined') return;
    const events = ['pointerdown', 'touchend', 'click', 'keydown'];

    const handler = () => {
      void this.unlockAudio().then(() => {
        if (this.unlocked) {
          events.forEach((e) => document.removeEventListener(e, handler, true));
        }
      });
    };

    events.forEach((e) => document.addEventListener(e, handler, { capture: true, passive: true }));
  }

  public async unlockAudio() {
    this.init();
    const ctx = this.audioCtx;
    if (ctx && ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {}
    }

    if (ctx && ctx.state === 'running' && !this.unlocked) {
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {}

      this.unlocked = true;

      if (this.isBGMActive && !this.bgmLoopTimeout) {
        this.scheduleBGMLoop();
      }
    }
  }

  public init() {
    if (typeof window === 'undefined') return;

    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
        this.audioCtx.onstatechange = () => {
          if (this.audioCtx?.state === 'running' && this.isBGMActive && !this.bgmLoopTimeout) {
            this.scheduleBGMLoop();
          }
        };
      }
    }

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }

    this.setupBGMNodes();
  }

  private setupBGMNodes() {
    if (!this.audioCtx || this.bgmGainNode) return;
    try {
      this.bgmGainNode = this.audioCtx.createGain();
      this.bgmFilterNode = this.audioCtx.createBiquadFilter();

      this.bgmFilterNode.type = 'lowpass';
      this.bgmFilterNode.frequency.setValueAtTime(1300, this.audioCtx.currentTime);
      this.bgmFilterNode.Q.setValueAtTime(1.0, this.audioCtx.currentTime);

      this.bgmFilterNode.connect(this.bgmGainNode);
      this.bgmGainNode.connect(this.audioCtx.destination);

      this.updateBGMGain();
    } catch {}
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    this.updateBGMGain();
    if (muted) {
      this.stopSpeech();
    } else if (this.isBGMActive && !this.bgmLoopTimeout) {
      this.scheduleBGMLoop();
    }
    this.notify();
  }

  public toggleMute() {
    this.setMuted(!this.isMuted);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.updateBGMGain();
    this.notify();
  }

  public isBusy(): boolean {
    return this.isPlayingAudio;
  }

  // =========================================================================
  // BACKGROUND MUSIC (BGM)
  // =========================================================================

  private updateBGMGain() {
    if (!this.audioCtx || !this.bgmGainNode) return;
    const now = this.audioCtx.currentTime;
    let targetGain = 0;

    if (!this.isMuted && this.isBGMActive) {
      const currentLevel = this.isBGMDucked ? 0.05 : this.bgmBaseVolume;
      targetGain = currentLevel * this.volume;
    }

    try {
      const g = this.bgmGainNode.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(targetGain, now + 0.15);
    } catch {
      this.bgmGainNode.gain.value = targetGain;
    }
  }

  public startBGM() {
    this.init();
    this.isBGMActive = true;
    this.updateBGMGain();
    if (!this.bgmLoopTimeout) {
      this.scheduleBGMLoop();
    }
  }

  public stopBGM() {
    this.isBGMActive = false;
    this.updateBGMGain();
    if (this.bgmLoopTimeout) {
      window.clearTimeout(this.bgmLoopTimeout);
      this.bgmLoopTimeout = null;
    }
    this.stopActiveBGMNotes();
  }

  public pauseBGM() {
    this.isBGMActive = false;
    this.updateBGMGain();
  }

  public resumeBGM() {
    this.isBGMActive = true;
    this.updateBGMGain();
    if (!this.bgmLoopTimeout) {
      this.scheduleBGMLoop();
    }
  }

  public duckBGM(duck: boolean) {
    this.isBGMDucked = duck;
    this.updateBGMGain();
  }

  public setBGMVolume(level: number) {
    this.bgmBaseVolume = Math.max(0.02, Math.min(0.5, level));
    this.updateBGMGain();
  }

  private stopActiveBGMNotes() {
    this.bgmActiveNodes.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch {}
    });
    this.bgmActiveNodes = [];
  }

  private scheduleBGMLoop() {
    if (!this.isBGMActive || !this.audioCtx || !this.bgmFilterNode) return;
    const ctx = this.audioCtx;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;

    const sequence: { freq: number; delay: number; duration: number }[] = [
      { freq: 261.63, delay: 0.0, duration: 2.2 },
      { freq: 392.0, delay: 0.35, duration: 1.8 },
      { freq: 523.25, delay: 0.75, duration: 1.5 },
      { freq: 659.25, delay: 1.2, duration: 1.6 },
      { freq: 587.33, delay: 1.7, duration: 1.4 },
      { freq: 523.25, delay: 2.25, duration: 1.8 },
      { freq: 349.23, delay: 3.0, duration: 2.0 },
      { freq: 440.0, delay: 3.4, duration: 1.8 },
      { freq: 523.25, delay: 3.85, duration: 1.5 },
      { freq: 659.25, delay: 4.35, duration: 1.6 },
      { freq: 523.25, delay: 4.85, duration: 1.4 },
      { freq: 440.0, delay: 5.35, duration: 1.8 },
      { freq: 220.0, delay: 6.0, duration: 2.2 },
      { freq: 329.63, delay: 6.4, duration: 1.8 },
      { freq: 440.0, delay: 6.85, duration: 1.5 },
      { freq: 523.25, delay: 7.35, duration: 1.6 },
      { freq: 493.88, delay: 7.85, duration: 1.4 },
      { freq: 392.0, delay: 8.35, duration: 1.8 },
      { freq: 196.0, delay: 9.0, duration: 2.2 },
      { freq: 293.66, delay: 9.4, duration: 1.8 },
      { freq: 392.0, delay: 9.85, duration: 1.5 },
      { freq: 493.88, delay: 10.35, duration: 1.6 },
      { freq: 587.33, delay: 10.85, duration: 1.4 },
      { freq: 523.25, delay: 11.35, duration: 1.8 },
    ];

    const loopDuration = 12.0;

    sequence.forEach((item) => {
      try {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.freq, now + item.delay);

        noteGain.gain.setValueAtTime(0.0001, now + item.delay);
        noteGain.gain.linearRampToValueAtTime(0.4, now + item.delay + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + item.delay + item.duration);

        osc.connect(noteGain);
        noteGain.connect(this.bgmFilterNode!);

        osc.onended = () => {
          try {
            osc.disconnect();
            noteGain.disconnect();
          } catch {}
          const idx = this.bgmActiveNodes.indexOf(osc);
          if (idx !== -1) this.bgmActiveNodes.splice(idx, 1);
        };

        osc.start(now + item.delay);
        osc.stop(now + item.delay + item.duration + 0.05);
        this.bgmActiveNodes.push(osc);
      } catch {}
    });

    this.bgmLoopTimeout = window.setTimeout(() => {
      this.bgmLoopTimeout = null;
      if (this.isBGMActive) this.scheduleBGMLoop();
    }, (loopDuration - 0.2) * 1000);
  }

  // =========================================================================
  // السرد الصوتي عبر Python Flask Local API (gTTS)
  // =========================================================================

  public stopAll(includeBGM: boolean = false) {
    this.stopSpeech();
    if (includeBGM) this.stopBGM();
    this.notify();
  }

  public stopSpeech() {
    this.speechToken++;
    const prev = this.finishPrev;
    this.finishPrev = null;

    if (typeof window !== 'undefined' && window.AndroidApp?.stopSpeaking) {
      try { window.AndroidApp.stopSpeaking(); } catch {}
    }

    if (this.currentSpeechAudio) {
      try {
        this.currentSpeechAudio.pause();
        this.currentSpeechAudio.currentTime = 0;
      } catch {}
      this.currentSpeechAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try { window.speechSynthesis.cancel(); } catch {}
}

    this.isPlayingAudio = false;
    this.duckBGM(false);
    if (prev) Promise.resolve().then(prev);
    this.notify();
  }

 public speakArabic(
  text: string,
  onEnd?: () => void,
  _pitch: number = 1.0,
  _rate: number = 0.9
): Promise<void> {
  return new Promise<void>((resolve) => {
    const token = ++this.speechToken;
    const prev = this.finishPrev;
    this.finishPrev = null;
    if (prev) Promise.resolve().then(prev);

    // أوقف أي صوت شغال قبل بدء الجديد (يمنع تداخل الأصوات فوق بعض)
    if (this.currentSpeechAudio) {
      try { this.currentSpeechAudio.pause(); } catch {}
      this.currentSpeechAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (token === this.speechToken) {
        this.finishPrev = null;
        this.currentSpeechAudio = null;
        this.isPlayingAudio = false;
        this.duckBGM(false);
        this.notify();
      }
      onEnd?.();
      resolve();
    };

    if (this.isMuted || !text.trim()) { finish(); return; }
    this.finishPrev = finish;

    this.isPlayingAudio = true;
    this.duckBGM(true);
    this.notify();

    // جسر أندرويد
    if (typeof window !== 'undefined' && window.AndroidApp?.speakDescription) {
      try { window.AndroidApp.speakDescription(text); } catch {}
      window.setTimeout(finish, Math.max(2500, text.length * 110)); // مؤقت حماية
      return;
    }

    void (async () => {
      try {
        const manifest = await this.loadManifest();
        const file = this.findAudioFile(manifest, text);
        if (!file) throw new Error('لا يوجد ملف صوتي جاهز لهذا النص');
        if (token !== this.speechToken) return; // اتلغى أثناء التحميل

        const audio = new Audio(`${import.meta.env.BASE_URL}audio/${file}`);
        audio.volume = this.volume;
        this.currentSpeechAudio = audio;
        let fellBack = false;
        const fallback = () => {
          if (fellBack || token !== this.speechToken) return;
          fellBack = true;
          this.fallbackSpeak(text, finish);
        };
        audio.onended = () => finish();
        audio.onerror = fallback;

        await audio.play();
      } catch (err) {
        if (token !== this.speechToken) return;
        console.warn('Pre-recorded audio unavailable, using browser voice:', err);
        this.fallbackSpeak(text, finish);
      }
    })();
  });
}

  // =========================================================================
  // المؤثرات الصوتية المركبة (Sound Effects)
  // =========================================================================

  public playSynthesizedSound(type: SoundType) {
    if (this.isMuted) return;
    this.init();
    const ctx = this.audioCtx;
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.renderSound(ctx, type);
      return;
    }

    const requestedAt = Date.now();
    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running' && Date.now() - requestedAt < 1000) {
          this.renderSound(ctx, type);
        }
      })
      .catch(() => {});
  }

  private tone(
    ctx: AudioContext,
    o: {
      type: OscillatorType;
      path: Array<[number, number]>;
      start?: number;
      dur: number;
      peak: number;
      attack?: number;
      exp?: boolean;
    }
  ) {
    const t0 = Math.max(ctx.currentTime, ctx.currentTime + (o.start ?? 0));
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = o.type;

    o.path.forEach(([off, f], i) => {
      const targetTime = t0 + off;
      const safeFreq = Math.max(1, f);
      if (i === 0) {
        osc.frequency.setValueAtTime(safeFreq, targetTime);
      } else if (o.exp) {
        osc.frequency.exponentialRampToValueAtTime(safeFreq, Math.max(targetTime, t0 + 0.002));
      } else {
        osc.frequency.linearRampToValueAtTime(safeFreq, targetTime);
      }
    });

    const peak = Math.max(0.0001, o.peak * this.volume);

    gain.gain.setValueAtTime(0.0001, t0);
    if (o.attack && o.attack > 0) {
      gain.gain.linearRampToValueAtTime(peak, t0 + o.attack);
    } else {
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.005);
    }
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + o.dur + 0.05);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {}
    };
  }

  private renderSound(ctx: AudioContext, type: SoundType) {
    try {
      switch (type) {
        case 'click':
          this.tone(ctx, { type: 'sine', path: [[0, 440], [0.08, 880]], exp: true, dur: 0.08, peak: 0.2 });
          break;

        case 'correct':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
            this.tone(ctx, { type: 'triangle', path: [[0, f]], start: i * 0.09, dur: 0.35, peak: 0.3, attack: 0.02 })
          );
          break;

        case 'wrong':
          [440, 392].forEach((f, i) =>
            this.tone(ctx, { type: 'sine', path: [[0, f]], start: i * 0.16, dur: 0.22, peak: 0.18 })
          );
          break;

        case 'sparkle':
          [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) =>
            this.tone(ctx, { type: 'sine', path: [[0, f]], start: i * 0.06, dur: 0.28, peak: 0.22, attack: 0.02 })
          );
          break;

        case 'fanfare': {
          const notes = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.5];
          const times = [0, 0.12, 0.24, 0.38, 0.52, 0.72];
          const lens = [0.1, 0.1, 0.1, 0.12, 0.18, 0.55];
          notes.forEach((f, i) =>
            this.tone(ctx, { type: 'triangle', path: [[0, f]], start: times[i], dur: lens[i], peak: 0.35, attack: 0.02 })
          );
          break;
        }

        case 'bird':
          this.tone(ctx, {
            type: 'sine',
            path: [[0, 1800], [0.08, 2600], [0.14, 2200], [0.22, 2800]],
            dur: 0.28,
            peak: 0.25,
          });
          break;

        case 'train':
          [587.33, 739.99].forEach((f) =>
            this.tone(ctx, { type: 'sawtooth', path: [[0, f]], dur: 0.45, peak: 0.12 })
          );
          break;

        case 'bell':
          this.tone(ctx, { type: 'sine', path: [[0, 1046.5]], dur: 0.6, peak: 0.35 });
          break;

        case 'car':
          [0, 0.14].forEach((off) =>
            this.tone(ctx, { type: 'sine', path: [[0, 420]], start: off, dur: 0.09, peak: 0.25 })
          );
          break;

        case 'lion':
          this.tone(ctx, {
            type: 'sawtooth',
            path: [[0, 140], [0.15, 220], [0.35, 120]],
            dur: 0.38,
            peak: 0.2,
          });
          break;

        case 'water':
          this.tone(ctx, { type: 'sine', path: [[0, 800], [0.12, 1600]], exp: true, dur: 0.14, peak: 0.3 });
          break;

        case 'magicGate':
          [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) =>
            this.tone(ctx, { type: 'sine', path: [[0, f]], start: i * 0.08, dur: 0.4, peak: 0.28, attack: 0.03 })
          );
          break;
      }
    } catch {}
  }
}

export const audioManager = new AudioManager();