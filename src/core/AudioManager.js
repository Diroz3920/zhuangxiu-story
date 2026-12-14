/**
 * 《装修避坑模拟器 · 第一篇 · 90平毛坯房生存实录》全局背景音乐管理器 (AudioManager.js)
 * 兼容桌面浏览器、移动端 WebView、微信小游戏及鸿蒙 ArkWeb 容器。
 *
 * 特性：
 * 1. 严禁 <audio autoplay> 硬播，监听首次用户交互（pointerdown / click / touchstart）解锁播放；
 * 2. 启动/恢复时 800ms 从 0 平滑淡入至默认音量 0.35（确保不盖过 ~0.8 的交互音效）；
 * 3. localStorage / wx.getStorageSync 持久化静音偏好（renovation_bgm_muted），手动静音后绝不强行开声；
 * 4. 监听 visibilitychange / pagehide / blur 切后台自动暂停，切回前台且未静音时自动恢复；
 * 5. 提供 pauseForAd / resumeAfterAd 供看广告复活期间自动静音避让；
 * 6. 提供 setMood('normal' | 'disaster') 坏结局平滑压低音量至 0.15。
 */

const STORAGE_KEY_BGM_MUTED = 'renovation_bgm_muted';
const DEFAULT_BGM_URL = './assets/audio/bgm_main.mp3';
const NORMAL_VOLUME = 0.35;
const DISASTER_VOLUME = 0.15;
const FADE_IN_MS = 800;
const MOOD_FADE_MS = 650;

function readMutedPref() {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      const val = wx.getStorageSync(STORAGE_KEY_BGM_MUTED);
      return val === '1' || val === true;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY_BGM_MUTED) === '1';
    }
  } catch (_e) {
    // 隐私模式或存储受限时默认不静音
  }
  return false;
}

function writeMutedPref(muted) {
  try {
    const val = muted ? '1' : '0';
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(STORAGE_KEY_BGM_MUTED, val);
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_BGM_MUTED, val);
    }
  } catch (_e) {
    // 静默容错
  }
}

export class AudioManager {
  constructor(options = {}) {
    this.src = options.src || DEFAULT_BGM_URL;
    this.normalVolume = typeof options.normalVolume === 'number' ? options.normalVolume : NORMAL_VOLUME;
    this.disasterVolume = typeof options.disasterVolume === 'number' ? options.disasterVolume : DISASTER_VOLUME;
    this.fadeInMs = typeof options.fadeInMs === 'number' ? options.fadeInMs : FADE_IN_MS;

    this.muted = readMutedPref();
    this.mood = 'normal';
    this.unlocked = false;
    this.pausedByLifecycle = false;
    this.pausedByAd = false;
    this.loadFailed = false;

    this.audio = null;
    this._fadeRaf = null;
    this._listeners = new Set();
    this._unlockBound = false;
    this._lifecycleBound = false;

    this._initAudioElement();
    this._bindUnlockOnFirstInteraction();
    this._bindLifecycleListeners();
  }

  _initAudioElement() {
    if (typeof Audio === 'undefined') return;
    try {
      const audio = new Audio();
      audio.src = this.src;
      audio.loop = true;
      audio.preload = 'auto';
      audio.autoplay = false;
      this._safeSetVolume(audio, 0);

      audio.addEventListener('error', () => {
        this.loadFailed = true;
        this._cancelFade();
        this._notify();
      });

      this.audio = audio;
    } catch (_e) {
      this.audio = null;
      this.loadFailed = true;
    }
  }

  _safeSetVolume(audio, vol) {
    if (!audio) return;
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0));
    try {
      audio.volume = clamped;
    } catch (_e) {
      // iOS Safari / 部分移动端 WebView 的 volume 只读时静默忽略
    }
  }

  _getTargetVolume() {
    return this.mood === 'disaster' ? this.disasterVolume : this.normalVolume;
  }

  _cancelFade() {
    if (this._fadeRaf !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._fadeRaf);
    }
    this._fadeRaf = null;
  }

  _fadeTo(targetVol, durationMs = this.fadeInMs, fromVol = null) {
    if (!this.audio) return;
    this._cancelFade();

    const startVol = fromVol !== null ? fromVol : (Number(this.audio.volume) || 0);
    const endVol = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 0 || typeof requestAnimationFrame !== 'function') {
      this._safeSetVolume(this.audio, endVol);
      return;
    }

    this._safeSetVolume(this.audio, startVol);
    const startTs = performance.now();
    const tick = (now) => {
      if (!this.audio || this.audio.paused) {
        this._fadeRaf = null;
        return;
      }
      const progress = Math.min(1, (now - startTs) / durationMs);
      // 平滑缓出曲线，听感更自然
      const eased = 1 - Math.pow(1 - progress, 2);
      this._safeSetVolume(this.audio, startVol + (endVol - startVol) * eased);
      if (progress < 1) {
        this._fadeRaf = requestAnimationFrame(tick);
      } else {
        this._fadeRaf = null;
      }
    };
    this._fadeRaf = requestAnimationFrame(tick);
  }

  _isPageVisible() {
    if (typeof document === 'undefined') return true;
    return document.visibilityState !== 'hidden';
  }

  _bindUnlockOnFirstInteraction() {
    if (this._unlockBound || typeof document === 'undefined') return;
    this._unlockBound = true;

    const events = ['pointerdown', 'click', 'touchstart'];
    const onFirstInteraction = () => {
      events.forEach((evt) => {
        document.removeEventListener(evt, onFirstInteraction, true);
      });
      this.unlockAndPlay();
    };

    events.forEach((evt) => {
      document.addEventListener(evt, onFirstInteraction, {
        once: true,
        capture: true,
        passive: true,
      });
    });
  }

  _bindLifecycleListeners() {
    if (this._lifecycleBound || typeof window === 'undefined' || typeof document === 'undefined') return;
    this._lifecycleBound = true;

    const pauseForBackground = () => {
      if (!this.audio) return;
      if (!this.audio.paused || this.unlocked) {
        this.pausedByLifecycle = true;
      }
      this._cancelFade();
      try {
        this.audio.pause();
      } catch (_e) {}
    };

    const resumeFromBackground = () => {
      if (!this._isPageVisible()) return;
      if (!this.pausedByLifecycle) return;
      this.pausedByLifecycle = false;
      // 严守规则：用户已手动静音或正在播广告时绝不强行开声
      if (this.muted || this.pausedByAd || !this.unlocked) return;
      this._startPlaybackWithFade(this.fadeInMs);
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        resumeFromBackground();
      } else {
        pauseForBackground();
      }
    });

    window.addEventListener('pagehide', pauseForBackground);
    window.addEventListener('blur', pauseForBackground);
    window.addEventListener('pageshow', resumeFromBackground);
    window.addEventListener('focus', resumeFromBackground);
  }

  /**
   * 在用户手势回调中解锁并尝试播放 BGM（若已静音则仅记录已解锁，绝不强制出声）
   */
  unlockAndPlay() {
    this.unlocked = true;
    if (this.muted || this.pausedByAd || this.pausedByLifecycle || !this._isPageVisible()) {
      this._notify();
      return;
    }
    this._startPlaybackWithFade(this.fadeInMs);
  }

  _startPlaybackWithFade(durationMs = this.fadeInMs) {
    if (!this.audio || this.loadFailed || this.muted || this.pausedByAd) return;
    if (!this.audio.paused) {
      // 已在播放，仅平滑过渡到当前目标音量
      this._fadeTo(this._getTargetVolume(), MOOD_FADE_MS);
      this._notify();
      return;
    }

    this._cancelFade();
    this._safeSetVolume(this.audio, 0);

    try {
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (this.muted || this.pausedByAd || this.pausedByLifecycle || !this._isPageVisible()) {
              try {
                this.audio.pause();
              } catch (_e) {}
              return;
            }
            this._fadeTo(this._getTargetVolume(), durationMs, 0);
            this._notify();
          })
          .catch(() => {
            // 浏览器策略拦截或加载异常：静默降级，不阻塞游戏主流程
            this._notify();
          });
      } else {
        this._fadeTo(this._getTargetVolume(), durationMs, 0);
        this._notify();
      }
    } catch (_e) {
      this._notify();
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(muted) {
    const next = Boolean(muted);
    this.muted = next;
    writeMutedPref(next);
    this.unlocked = true;

    if (next) {
      this._cancelFade();
      if (this.audio) {
        try {
          this.audio.pause();
        } catch (_e) {}
      }
    } else if (!this.pausedByAd && !this.pausedByLifecycle && this._isPageVisible()) {
      this._startPlaybackWithFade(this.fadeInMs);
    }

    this._notify();
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  /**
   * 广告播放期间静音避让（老夫妻急救赞助 / 看广告复活）
   */
  pauseForAd() {
    this.pausedByAd = true;
    this._cancelFade();
    if (this.audio) {
      try {
        this.audio.pause();
      } catch (_e) {}
    }
    this._notify();
  }

  /**
   * 广告结束返回游戏后恢复播放（遵循用户静音偏好）
   */
  resumeAfterAd() {
    this.pausedByAd = false;
    if (!this.muted && !this.pausedByLifecycle && this._isPageVisible() && this.unlocked) {
      this._startPlaybackWithFade(this.fadeInMs);
    }
    this._notify();
  }

  /**
   * 结局氛围微调：'normal' (0.35) | 'disaster' (0.15)
   */
  setMood(mode = 'normal') {
    const nextMood = mode === 'disaster' ? 'disaster' : 'normal';
    if (this.mood === nextMood) return;
    this.mood = nextMood;
    if (this.audio && !this.audio.paused && !this.muted && !this.pausedByAd) {
      this._fadeTo(this._getTargetVolume(), MOOD_FADE_MS);
    }
  }

  onChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    listener({ muted: this.muted, mood: this.mood });
    return () => this._listeners.delete(listener);
  }

  _notify() {
    const state = { muted: this.muted, mood: this.mood };
    this._listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (_e) {}
    });
  }
}

export const audioManager = new AudioManager();
