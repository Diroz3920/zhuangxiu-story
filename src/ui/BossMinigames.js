/**
 * 《装修避坑模拟器》8 套阶段 Boss 写实微玩法引擎 (BossMinigames.js)
 * 全面接入 16-bit 暖调星露谷像素美术素材（assets/boss/common & game_01~08），
 * 保留 Web Audio 拟声、高亮提示、容错判定与防卡死收尾逻辑。
 */

const BOSS_ART = {
  common: {
    foreman: './assets/characters/foreman_portrait.png',
    check: './assets/boss/common/icon_check.png',
    cross: './assets/boss/common/icon_cross.png',
    flag: './assets/boss/common/icon_flag.png',
    hint: './assets/boss/common/icon_hint_bulb.png',
  },
  g01: {
    dial: './assets/boss/game_01/gauge_dial.png',
    needle: './assets/boss/game_01/gauge_needle.png',
    alert: './assets/boss/game_01/gauge_alert.png',
  },
  g02: {
    on: './assets/boss/game_02/breaker_on.png',
    off: './assets/boss/game_02/breaker_off.png',
    tester: './assets/boss/game_02/phase_tester.png',
    floorplan: './assets/boss/game_02/floorplan_circuit.png',
    box: './assets/boss/game_02/breaker_box.png',
  },
  g03: {
    bg: './assets/boss/game_03/sunken_bathroom_bg.png',
    neighbor: './assets/boss/game_03/downstairs_neighbor.png',
    foremanPour: './assets/boss/game_03/foreman_pour_water.png',
    leakFx: './assets/boss/game_03/ceiling_leak_fx.png',
    clock: './assets/boss/game_03/clock_48h.png',
    leakIco: './assets/boss/game_03/leak_spot.png',
  },
  g04: {
    hammer: './assets/boss/game_04/hammer.png',
    tileIntact: './assets/boss/game_04/tile_intact.png',
    tileHollow: './assets/boss/game_04/tile_hollow.png',
    tileSolid: './assets/boss/game_04/tile_solid.png',
  },
  g05: {
    ruler: './assets/boss/game_05/level_ruler.png',
    gapWarn: './assets/boss/game_05/gap_warn.png',
    spiritLevel: './assets/boss/game_05/spirit_level_ruler.png',
    bubble: './assets/boss/game_05/level_bubble.png',
    lightGap: './assets/boss/game_05/wall_light_gap.png',
  },
  g06: {
    bg: './assets/boss/game_06/painted_wall_bg.png',
    workLight: './assets/boss/game_06/work_light.png',
    tape: './assets/boss/game_06/masking_tape.png',
    lamp: './assets/boss/game_06/work_lamp.png',
    flaw: './assets/boss/game_06/wall_flaw.png',
  },
  g07: {
    redPen: './assets/boss/game_07/red_pen.png',
    magnifier: './assets/boss/game_07/magnifier.png',
  },
  g08: {
    hinge: './assets/boss/game_08/hinge_icon.png',
    glass: './assets/boss/game_08/glass_3c.png',
    houseBg: './assets/boss/game_08/stardew_house_bg.png',
  },
};

function pxImg(src, cls = 'mg-ico pixel-sprite') {
  return `<img class="${cls}" src="${src}" alt="" />`;
}

// 轻量 Web Audio 拟声合成器（无外部音频依赖）
let audioCtx = null;
function playTone(freq, duration = 0.09, type = 'sine', gainVal = 0.08) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_e) {
    // 静音或浏览器限制时静默跳过
  }
}

const SFX = {
  // 实心好砖：高频短促干脆“咔/哒”（900~1350Hz，衰减 <55ms，无尾音）
  solid: () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1320, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch (_e) {}
  },
  // 空鼓隐患砖：低频沉闷空腔共鸣“咚——”（175~230Hz + 二次回响，衰减 ~290ms）
  hollow: () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      // 主空腔低频共鸣
      const osc1 = audioCtx.createOscillator();
      const g1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(225, now);
      osc1.frequency.exponentialRampToValueAtTime(172, now + 0.28);
      g1.gain.setValueAtTime(0.28, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc1.connect(g1);
      g1.connect(audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.31);

      // 轻微二次空腔回响
      const osc2 = audioCtx.createOscillator();
      const g2 = audioCtx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(340, now + 0.05);
      osc2.frequency.exponentialRampToValueAtTime(240, now + 0.24);
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.setValueAtTime(0.11, now + 0.05);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc2.connect(g2);
      g2.connect(audioCtx.destination);
      osc2.start(now + 0.045);
      osc2.stop(now + 0.27);
    } catch (_e) {}
  },
  click: () => playTone(520, 0.05, 'square', 0.08),
  hit: () => {
    playTone(620, 0.07, 'sine', 0.16);
    setTimeout(() => playTone(880, 0.1, 'sine', 0.16), 70);
  },
  wrong: () => playTone(190, 0.18, 'sawtooth', 0.13),
};

const TILE_AUDIO_URLS = {
  solid: './assets/audio/tile_solid_1.mp3',
  hollow: './assets/audio/tile_hollow_1.mp3',
};

const tileAudioBuffers = { solid: null, hollow: null };
let tileAudioLoading = null;

function ensureAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function preloadTileAudioBuffers() {
  if (tileAudioLoading) return tileAudioLoading;
  const ctx = ensureAudioContext();
  if (!ctx) return Promise.resolve();

  const loadOne = async (kind) => {
    try {
      const res = await fetch(TILE_AUDIO_URLS[kind]);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      tileAudioBuffers[kind] = await ctx.decodeAudioData(arr);
    } catch (_e) {
      tileAudioBuffers[kind] = null;
    }
  };

  tileAudioLoading = Promise.all([loadOne('solid'), loadOne('hollow')]).catch(() => {});
  return tileAudioLoading;
}

function playTileKnockSound(kind) {
  const ctx = ensureAudioContext();
  const buf = tileAudioBuffers[kind];
  if (ctx && buf) {
    try {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.85, ctx.currentTime);
      src.buffer = buf;
      src.playbackRate.value = 1.0;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      return;
    } catch (_e) {}
  }
  // 音频未就绪或加载失败时平滑回退到原 Web Audio 合成音
  preloadTileAudioBuffers();
  if (kind === 'hollow') SFX.hollow();
  else SFX.solid();
}

function tryVibrate(pattern) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (_e) {}
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 统一挂载入口
 * @returns {{ useHint: () => boolean, stop: () => void }}
 */
export function mountBossMinigame(container, boss, callbacks) {
  container.innerHTML = '';
  const type = boss.minigameType;

  if (type === 'pressure_gauge') return mountPressureGauge(container, boss, callbacks);
  if (type === 'breaker_panel') return mountBreakerPanel(container, boss, callbacks);
  if (type === 'flashlight_scan' || type === 'waterproof_stakeout') return mountWaterproofStakeout(container, boss, callbacks);
  if (type === 'hollow_hammer') return mountHollowHammer(container, boss, callbacks);
  if (type === 'ruler_gap') return mountRulerGap(container, boss, callbacks);
  if (type === 'sidelight_wall') return mountSideLightWall(container, boss, callbacks);
  if (type === 'bill_audit') return mountBillAudit(container, boss, callbacks);
  return mountHardwareInspect(container, boss, callbacks);
}

/* ================= 1. 水管打压保压盯表（黄铜指针表盘 + 独立旋转指针 + 工长干扰气泡） ================= */
function mountPressureGauge(container, boss, cb) {
  let found = 0;
  let mistakes = 0;
  let inDropWindow = false;
  let capturedThisDrop = false;
  let hintArmed = false;
  let stopped = false;

  const foremanLines = [
    '工长：“老板差不多行了，瓦工催着封槽呢！”',
    '工长：“这表一直稳得很，别死盯着啦！”',
    '工长：“微微晃一下是热胀冷缩，正常！”',
    '工长：“我干了十年没漏过，快签字吧！”',
  ];

  // 将 MPa (0.58 ~ 0.90) 映射为表盘指针角度 (-52deg 红区 ~ +56deg 绿区)
  const mpaToDeg = (mpa) => {
    const clamped = Math.max(0.56, Math.min(0.92, Number(mpa)));
    return Math.round(-62 + ((clamped - 0.56) / (0.92 - 0.56)) * 124);
  };

  container.innerHTML = `
    <div class="mg-pressure">
      <div class="mg-barrage-box">
        <img class="mg-barrage-avatar pixel-sprite" src="${BOSS_ART.common.foreman}" alt="工长" />
        <div id="mg-barrage" class="mg-barrage-text">${foremanLines[0]}</div>
      </div>

      <div id="mg-gauge" class="mg-gauge-px">
        <div class="mg-gauge-dial-wrap">
          <img class="mg-gauge-dial pixel-sprite" src="${BOSS_ART.g01.dial}" alt="黄铜打压表盘" />
          <img id="mg-needle" class="mg-gauge-needle pixel-sprite" src="${BOSS_ART.g01.needle}" alt="" style="transform: rotate(${mpaToDeg(0.85)}deg);" />
        </div>
        <div class="mg-gauge-readout">
          <span class="mg-gauge-tag">PPR 给水打压表</span>
          <div id="mg-psi" class="mg-flip-readout">0.85 <small>MPa</small></div>
          <div id="mg-psi-status" class="mg-psi-status">稳压正常（勿误按）</div>
        </div>
      </div>

      <button id="btn-capture-drop" type="button" class="btn-pixel-alert btn-lg mg-action-btn">
        ${pxImg(BOSS_ART.g01.alert, 'mg-btn-ico pixel-sprite')}
        <span>发现异常掉压！立即抓拍</span>
      </button>
    </div>
  `;

  const gaugeEl = container.querySelector('#mg-gauge');
  const needleEl = container.querySelector('#mg-needle');
  const psiEl = container.querySelector('#mg-psi');
  const statusEl = container.querySelector('#mg-psi-status');
  const barrageEl = container.querySelector('#mg-barrage');
  const btn = container.querySelector('#btn-capture-drop');

  const setReading = (val) => {
    psiEl.innerHTML = `${val} <small>MPa</small>`;
    needleEl.style.transform = `rotate(${mpaToDeg(val)}deg)`;
  };

  let tickCount = 0;
  let dropTicksLeft = 0;
  let nextDropAt = 3;

  const loop = setInterval(() => {
    if (stopped) return;
    tickCount += 1;

    if (tickCount % 4 === 0) {
      barrageEl.textContent = foremanLines[Math.floor(Math.random() * foremanLines.length)];
    }

    if (dropTicksLeft > 0) {
      dropTicksLeft -= 1;
      const val = (0.64 + Math.random() * 0.07).toFixed(2);
      setReading(val);
      if (dropTicksLeft === 0) {
        inDropWindow = false;
        gaugeEl.classList.remove('drop', 'hinted');
        statusEl.textContent = '稳压正常（勿误按）';
        nextDropAt = tickCount + 2 + Math.floor(Math.random() * 3);
      }
      return;
    }

    if (hintArmed && tickCount === nextDropAt - 1) {
      gaugeEl.classList.add('hinted');
      statusEl.innerHTML = `${pxImg(BOSS_ART.common.hint)} 预警：指针即将异常掉压！`;
    }

    if (tickCount >= nextDropAt) {
      inDropWindow = true;
      capturedThisDrop = false;
      hintArmed = false;
      dropTicksLeft = 3;
      gaugeEl.classList.remove('hinted');
      gaugeEl.classList.add('drop');
      const val = (0.65 + Math.random() * 0.06).toFixed(2);
      setReading(val);
      statusEl.innerHTML = `${pxImg(BOSS_ART.common.flag)} 明显掉压！快抓拍留证！`;
      SFX.hollow();
    } else {
      const normal = (0.83 + Math.random() * 0.03).toFixed(2);
      setReading(normal);
    }
  }, 800);

  btn.addEventListener('click', () => {
    if (stopped) return;
    if (inDropWindow && !capturedThisDrop) {
      capturedThisDrop = true;
      found += 1;
      SFX.hit();
      statusEl.innerHTML = `${pxImg(BOSS_ART.common.check)} 抓拍掉压证据成功 (${found}/${boss.totalHazards})`;
      cb.onProgress(found, mistakes);
      if (found >= boss.totalHazards) {
        stopped = true;
        clearInterval(loop);
        cb.onComplete({ foundCount: found, totalHazards: boss.totalHazards, mistakes, timedOut: false });
      }
    } else {
      mistakes += 1;
      SFX.wrong();
      gaugeEl.classList.add('wrong');
      setTimeout(() => gaugeEl.classList.remove('wrong'), 350);
      statusEl.innerHTML = `${pxImg(BOSS_ART.common.cross)} 此时稳压正常，误判冤枉师傅了！`;
      cb.onProgress(found, mistakes);
      if (mistakes >= boss.maxMistakes) {
        stopped = true;
        clearInterval(loop);
        cb.onComplete({ foundCount: found, totalHazards: boss.totalHazards, mistakes, timedOut: false });
      }
    }
  });

  return {
    useHint: () => {
      if (stopped || hintArmed) return false;
      hintArmed = true;
      statusEl.innerHTML = `${pxImg(BOSS_ART.common.hint)} 已开启预警：下次掉压前将亮框提示`;
      return true;
    },
    stop: () => {
      stopped = true;
      clearInterval(loop);
    },
  };
}

/* ================= 2. 强弱电回路拉闸排查（配电箱空开 + 90平 户型电路灯珠实时联动） ================= */
function mountBreakerPanel(container, boss, cb) {
  const targetHazards = Math.min(3, Math.max(1, boss.totalHazards || 3));

  // 5 路固定回路与户型图坐标（%）
  const circuits = [
    { id: 'lighting', short: '照明', roomName: '全屋照明', x: 50, y: 45, hasGfci: false, isOn: true, flagged: false, faultType: null },
    { id: 'fridge', short: '冰箱', roomName: '冰箱专线', x: 20, y: 27, hasGfci: false, isOn: true, flagged: false, faultType: null },
    { id: 'bath', short: '卫浴', roomName: '卫生间', x: 82, y: 27, hasGfci: true, isOn: true, flagged: false, faultType: null },
    { id: 'weak', short: '弱电', roomName: '弱电箱', x: 20, y: 74, hasGfci: false, isOn: true, flagged: false, faultType: null },
    { id: 'ac', short: '空调', roomName: '主卧空调', x: 82, y: 74, hasGfci: true, isOn: true, flagged: false, faultType: null },
  ];

  // 随机分配真实视觉隐患（绝不剧透文字，纯靠拉闸/按 T 键观察灯珠与开关反应自行判断）
  // 1) fridge 串接到 lighting（拉下照明，冰箱灯珠跟着灭；单拉冰箱不断电）
  // 2) bath 漏保失灵（按 T 键开关不弹跳，卫生间灯珠常亮）
  // 3) ac 串接到 weak（拉下空调，弱电箱灯珠也跟着灭）
  const faultPool = shuffle([
    { id: 'fridge', faultType: 'cross_lighting' },
    { id: 'bath', faultType: 'gfci_stuck' },
    { id: 'ac', faultType: 'cross_weak' },
  ]).slice(0, targetHazards);

  faultPool.forEach((f) => {
    const c = circuits.find((x) => x.id === f.id);
    if (c) c.faultType = f.faultType;
  });

  const byId = (id) => circuits.find((c) => c.id === id);

  // 根据各空开当前通断状态计算户型图 5 颗灯珠的真实供电状态
  function isRoomPowered(roomId) {
    const lighting = byId('lighting');
    const fridge = byId('fridge');
    const bath = byId('bath');
    const weak = byId('weak');
    const ac = byId('ac');

    if (roomId === 'fridge' && fridge.faultType === 'cross_lighting') {
      return lighting.isOn; // 串线到照明：照明断电它就灭，拉自己反而不断电
    }
    if (roomId === 'weak' && ac.faultType === 'cross_weak') {
      return weak.isOn && ac.isOn; // 被空调回路串接：拉下空调弱电箱也会断电
    }
    return byId(roomId).isOn;
  }

  let found = 0;
  let mistakes = 0;
  let stopped = false;

  container.innerHTML = `
    <div class="mg-circuit-wrap">
      <div class="mg-floorplan-box">
        <img class="mg-floorplan-bg pixel-sprite" src="${BOSS_ART.g02.floorplan}" alt="90平户型电路图" />
        ${circuits
          .map(
            (c) => `
            <div class="mg-room-node lit" data-room="${c.id}" style="left:${c.x}%;top:${c.y}%;">
              <span class="mg-room-led"></span>
              <span class="mg-room-tag">${c.roomName}</span>
            </div>
          `
          )
          .join('')}
      </div>

      <div class="mg-circuit-tip">
        <span class="led-dot-sample on"></span>通电
        <span class="led-dot-sample off"></span>断电
        <em>· 点击空开拉闸或按 [T] 测漏保，观察灯珠揪出异常回路</em>
      </div>

      <div class="mg-breaker-cabinet">
        <img class="mg-cabinet-bg pixel-sprite" src="${BOSS_ART.g02.box}" alt="配电箱" />
        <div class="mg-breaker-slots">
          ${circuits
            .map(
              (c) => `
              <div class="mg-breaker-slot" data-cid="${c.id}">
                <span class="mg-slot-name">${c.short}</span>
                <button type="button" class="mg-switch-btn" data-act="toggle" title="点击拉闸/合闸">
                  <img class="mg-switch-img pixel-sprite" src="${BOSS_ART.g02.on}" alt="${c.roomName}开关" />
                </button>
                ${
                  c.hasGfci
                    ? `<button type="button" class="mg-gfci-btn" data-act="gfci" title="漏保测试按钮">T 漏保</button>`
                    : `<span class="mg-gfci-spacer"></span>`
                }
                <button type="button" class="mg-slot-flag" data-act="flag" title="标为隐患">
                  ${pxImg(BOSS_ART.common.flag, 'mg-mini-ico pixel-sprite')}
                  <span>标隐患</span>
                </button>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  function syncVisuals() {
    circuits.forEach((c) => {
      const node = container.querySelector(`.mg-room-node[data-room="${c.id}"]`);
      const powered = isRoomPowered(c.id);
      if (node) {
        node.classList.toggle('lit', powered);
        node.classList.toggle('off', !powered);
      }
      const slot = container.querySelector(`.mg-breaker-slot[data-cid="${c.id}"]`);
      if (slot) {
        const img = slot.querySelector('.mg-switch-img');
        if (img) img.src = c.isOn ? BOSS_ART.g02.on : BOSS_ART.g02.off;
      }
    });
  }

  circuits.forEach((c) => {
    const slot = container.querySelector(`.mg-breaker-slot[data-cid="${c.id}"]`);
    const toggleBtn = slot.querySelector('[data-act="toggle"]');
    const gfciBtn = slot.querySelector('[data-act="gfci"]');
    const flagBtn = slot.querySelector('[data-act="flag"]');

    toggleBtn.addEventListener('click', () => {
      if (stopped) return;
      c.isOn = !c.isOn;
      SFX.click();
      syncVisuals();
    });

    if (gfciBtn) {
      gfciBtn.addEventListener('click', () => {
        if (stopped) return;
        if (!c.isOn) {
          SFX.click();
          return;
        }
        if (c.faultType === 'gfci_stuck') {
          // 失灵漏保：按 T 键开关纹丝不动、灯珠保持常亮！
          SFX.hollow();
          slot.classList.add('gfci-stuck');
          setTimeout(() => slot.classList.remove('gfci-stuck'), 320);
        } else {
          // 正常漏保：按 T 键瞬间自动弹跳断开！
          c.isOn = false;
          SFX.solid();
          syncVisuals();
        }
      });
    }

    flagBtn.addEventListener('click', () => {
      if (stopped || c.flagged) return;
      c.flagged = true;
      flagBtn.disabled = true;

      if (c.faultType) {
        found += 1;
        SFX.hit();
        slot.classList.remove('hinted');
        slot.classList.add('hit');
        flagBtn.innerHTML = `${pxImg(BOSS_ART.common.check, 'mg-mini-ico pixel-sprite')}<span>已揪出</span>`;
        cb.onProgress(found, mistakes);
        if (found >= targetHazards) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
        }
      } else {
        mistakes += 1;
        SFX.wrong();
        slot.classList.add('wrong');
        flagBtn.innerHTML = `${pxImg(BOSS_ART.common.cross, 'mg-mini-ico pixel-sprite')}<span>正常</span>`;
        cb.onProgress(found, mistakes);
        if (mistakes >= boss.maxMistakes) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
        }
      }
    });
  });

  syncVisuals();

  return {
    useHint: () => {
      if (stopped) return false;
      const target = circuits.find((c) => c.faultType && !c.flagged);
      if (!target) return false;
      const slot = container.querySelector(`.mg-breaker-slot[data-cid="${target.id}"]`);
      if (!slot || slot.classList.contains('hinted')) return false;
      slot.classList.add('hinted');
      return true;
    },
    stop: () => {
      stopped = true;
    },
  };
}

/* ================= 3. 48h 闭水蓄水盯梢（严锁 4:3 实测双房间裁切层 + 真透明像素精灵） ================= */
function mountWaterproofStakeout(container, boss, cb) {
  const targetHazards = Math.min(4, Math.max(2, boss.totalHazards || 3));
  let phase = 'fill'; // 'fill' | 'resetting' | 'stakeout'
  // waterLevel 直接对应左上沉箱裁切层内的积水百分比高度（0%..21%）：
  // 6.2% ~ 13.8% 为紧凑 2~3cm 合格绿区；14.7% 严格齐平右上毛坯卧室水泥地坪标高（漫水红线）
  let waterLevel = 0;
  let filling = false;
  let rafId = null;
  let lastFrameTs = 0;

  let found = 0;
  let mistakes = 0;
  let stopped = false;

  let hours = 0;
  let activeEvent = null;
  let hintArmed = false;
  let stakeoutTicker = null;
  let pendingTimers = [];

  const trackTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter((x) => x !== id);
      if (!stopped) fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  };

  container.innerHTML = `
    <div class="mg-wp-wrap">
      <div class="mg-wp-top">
        <div class="mg-wp-clock-box">
          <div id="mg-wp-clock" class="mg-wp-clock">
            <img class="mg-wp-clock-img pixel-sprite" src="${BOSS_ART.g03.clock}" alt="" />
            <span class="mg-wp-clock-hand"></span>
          </div>
          <span id="mg-wp-hours" class="mg-wp-hours">阶段 1/2 · 蓄水定标</span>
        </div>
        <div class="mg-wp-progress-track">
          <div id="mg-wp-progress-fill" class="mg-wp-progress-fill" style="width:0%;"></div>
        </div>
      </div>

      <!-- 与 4:3 底图严格 100% 等宽等高的内层定位舞台，彻底杜绝坐标漂移 -->
      <div id="mg-wp-scene" class="mg-wp-stage-box">
        <img class="mg-wp-bg-exact pixel-sprite" src="${BOSS_ART.g03.bg}" alt="上下双层毛坯与精装剖面图" />

        <!-- 左上毛坯沉箱独立裁切层（9.1%, 12.7%, 33.4% x 42.3%, overflow: hidden） -->
        <div class="mg-wp-tl-clip">
          <div id="mg-wp-stream" class="mg-wp-stream-tl hidden"></div>

          <div id="mg-wp-water" class="mg-wp-water-tl" style="height:0%;"></div>

          <div id="mg-wp-steam" class="mg-wp-steam hidden">
            <span></span><span></span><span></span>
          </div>

          <!-- 沉箱右侧内壁紧凑标尺（总高 21% 不超防水漆上沿；红线 14.7% 严格齐平右上卧室地坪） -->
          <div class="mg-wp-ruler-tl" aria-hidden="true">
            <span class="rtl-red"></span>
            <span class="rtl-redline"></span>
            <span class="rtl-gap"></span>
            <span class="rtl-green"></span>
            <span class="rtl-low"></span>
          </div>

          <!-- 工长从左上卫生间右侧探身提蓝桶向左偷倒水 -->
          <button id="mg-wp-cheat-btn" type="button" class="mg-wp-foreman-pour" aria-label="抓工长偷加水">
            <img class="pixel-sprite" src="${BOSS_ART.g03.foremanPour}" alt="工长提蓝桶偷倒水" />
          </button>
        </div>

        <!-- 右上毛坯水泥卧室：仅漫水超过 14.7% 红线时靠隔墙地面摊开的水渍 -->
        <div id="mg-wp-flood" class="mg-wp-flood-real hidden"></div>

        <!-- 左下精装卫生间独立裁切层（9.1%, 58.6%, 33.4% x 35.1%, overflow: hidden） -->
        <div class="mg-wp-bl-clip">
          <!-- 无黑边多层正片叠底吊顶潮湿水斑 + 左侧淋浴区下落像素水滴与落地水花 -->
          <button id="mg-wp-leak-btn" type="button" class="mg-wp-leak-zone" aria-label="叫停真漏水">
            <span class="mg-wp-stain-outer"></span>
            <span class="mg-wp-stain-inner"></span>
            <span class="mg-wp-drop d1"></span>
            <span class="mg-wp-drop d2"></span>
            <span class="mg-wp-splash s1"></span>
          </button>

          <!-- 楼下邻居：默认隐藏在右侧边界外，仅真漏水触发 150ms 后快速滑入登场 -->
          <div id="mg-wp-neighbor" class="mg-wp-neighbor-bl">
            <svg id="mg-wp-anger-mark" class="mg-wp-anger-svg hidden" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
              <rect x="2" y="1" width="2" height="3" fill="#D1493E"/><rect x="1" y="3" width="3" height="2" fill="#D1493E"/>
              <rect x="8" y="1" width="2" height="3" fill="#D1493E"/><rect x="8" y="3" width="3" height="2" fill="#D1493E"/>
              <rect x="1" y="7" width="3" height="2" fill="#D1493E"/><rect x="2" y="8" width="2" height="3" fill="#D1493E"/>
              <rect x="8" y="7" width="3" height="2" fill="#D1493E"/><rect x="8" y="8" width="2" height="3" fill="#D1493E"/>
            </svg>
            <img class="pixel-sprite" src="${BOSS_ART.g03.neighbor}" alt="楼下邻居" />
          </div>
        </div>

        <!-- 对象提示感叹号预警 -->
        <div id="mg-wp-warn-badge" class="mg-wp-warn-badge hidden">!</div>

        <!-- 抓拍闪光灯层 -->
        <div id="mg-wp-flash" class="mg-wp-flash"></div>
      </div>

      <div id="mg-wp-status" class="mg-wp-status-bar">
        <img class="mg-wp-status-avatar pixel-sprite" src="${BOSS_ART.common.foreman}" alt="工长" />
        <span id="mg-wp-status-text">长按放水键，松手将水位停在右侧紧凑绿区内（别超过齐平卧室的红线）！</span>
      </div>

      <!-- 阶段 1：长按放水键 -->
      <div id="mg-wp-phase1-bar" class="mg-wp-phase1-bar">
        <button id="btn-wp-fill" type="button" class="btn-pixel-primary btn-lg mg-wp-fill-btn">
          ${pxImg(BOSS_ART.g03.leakIco, 'mg-btn-ico pixel-sprite')}
          <span>长按放水（松手定标）</span>
        </button>
      </div>

      <!-- 阶段 2：抓漏水 & 抓工长作弊双键 -->
      <div id="mg-wp-phase2-bar" class="mg-wp-phase2-bar hidden">
        <button id="btn-wp-leak" type="button" class="btn-pixel-alert mg-wp-act-btn">
          ${pxImg(BOSS_ART.g03.leakIco, 'mg-btn-ico pixel-sprite')}
          <span>叫停真漏水</span>
        </button>
        <button id="btn-wp-cheat" type="button" class="btn-pixel-amber mg-wp-act-btn">
          ${pxImg(BOSS_ART.g01.alert, 'mg-btn-ico pixel-sprite')}
          <span>抓工长偷加水</span>
        </button>
      </div>
    </div>
  `;

  const clockEl = container.querySelector('#mg-wp-clock');
  const hoursEl = container.querySelector('#mg-wp-hours');
  const progFill = container.querySelector('#mg-wp-progress-fill');
  const sceneEl = container.querySelector('#mg-wp-scene');
  const streamEl = container.querySelector('#mg-wp-stream');
  const waterEl = container.querySelector('#mg-wp-water');
  const steamEl = container.querySelector('#mg-wp-steam');
  const floodEl = container.querySelector('#mg-wp-flood');
  const cheatBtn = container.querySelector('#mg-wp-cheat-btn');
  const leakBtn = container.querySelector('#mg-wp-leak-btn');
  const neighborEl = container.querySelector('#mg-wp-neighbor');
  const angerMark = container.querySelector('#mg-wp-anger-mark');
  const warnBadge = container.querySelector('#mg-wp-warn-badge');
  const flashEl = container.querySelector('#mg-wp-flash');
  const statusTextEl = container.querySelector('#mg-wp-status-text');
  const p1Bar = container.querySelector('#mg-wp-phase1-bar');
  const p2Bar = container.querySelector('#mg-wp-phase2-bar');
  const btnFill = container.querySelector('#btn-wp-fill');
  const btnLeak = container.querySelector('#btn-wp-leak');
  const btnCheat = container.querySelector('#btn-wp-cheat');

  function setWaterVisual(lvl) {
    waterLevel = Math.max(0, Math.min(20.5, lvl));
    waterEl.style.height = `${waterLevel.toFixed(1)}%`;
    floodEl.classList.toggle('hidden', waterLevel <= 14.7);
  }

  function triggerMistake(msg) {
    mistakes += 1;
    SFX.wrong();
    sceneEl.classList.add('wrong');
    setTimeout(() => sceneEl.classList.remove('wrong'), 340);
    statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.cross, 'mg-mini-ico pixel-sprite')} ${msg}`;
    cb.onProgress(found, mistakes);
    if (mistakes >= boss.maxMistakes) {
      cleanupAll();
      cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
      return true;
    }
    return false;
  }

  function cleanupAll() {
    stopped = true;
    filling = false;
    if (rafId) cancelAnimationFrame(rafId);
    clearInterval(stakeoutTicker);
    pendingTimers.forEach((id) => clearTimeout(id));
    pendingTimers = [];
    clockEl.classList.remove('spinning');
  }

  // ---- 阶段 1：精准蓄水（放缓流速：从池底升至 14.7% 红线约 2.4 秒，绿区 6.2%~13.8%） ----
  function fillLoop(ts) {
    if (!filling || stopped || phase !== 'fill') return;
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = (ts - lastFrameTs) / 1000;
    lastFrameTs = ts;
    setWaterVisual(waterLevel + dt * 6.1);
    if (waterLevel >= 20.0) {
      stopFilling();
      return;
    }
    rafId = requestAnimationFrame(fillLoop);
  }

  function startFilling(e) {
    if (e) e.preventDefault();
    if (stopped || phase !== 'fill' || filling) return;
    filling = true;
    lastFrameTs = 0;
    streamEl.classList.remove('hidden');
    btnFill.classList.add('pressing');
    SFX.click();
    rafId = requestAnimationFrame(fillLoop);
  }

  function stopFilling() {
    if (!filling || stopped || phase !== 'fill') return;
    filling = false;
    if (rafId) cancelAnimationFrame(rafId);
    streamEl.classList.add('hidden');
    btnFill.classList.remove('pressing');

    if (waterLevel >= 6.2 && waterLevel <= 14.7) {
      phase = 'stakeout';
      SFX.hit();
      statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.check, 'mg-mini-ico pixel-sprite')} 蓄水达标！进入 48h 闭水快进观察…`;
      btnFill.disabled = true;
      trackTimeout(beginStakeoutPhase, 720);
    } else {
      phase = 'resetting';
      const isOverflow = waterLevel > 14.7;
      const msg = isOverflow
        ? '水漫隔壁毛坯卧室！保洁阿姨连夜赶来…（自动排水重来）'
        : '水位太浅不够 2cm，工长笑而不语…（重新蓄水）';
      const failed = triggerMistake(msg);
      if (!failed) {
        trackTimeout(() => {
          setWaterVisual(0);
          phase = 'fill';
          statusTextEl.textContent = '长按放水，松手将水位精准停在标尺绿区（勿超红线）！';
        }, 1050);
      }
    }
  }

  btnFill.addEventListener('pointerdown', startFilling);
  btnFill.addEventListener('pointerup', stopFilling);
  btnFill.addEventListener('pointerleave', stopFilling);
  btnFill.addEventListener('pointercancel', stopFilling);

  // ---- 阶段 2：48h 闭水快进盯梢 ----
  function beginStakeoutPhase() {
    p1Bar.classList.add('hidden');
    p2Bar.classList.remove('hidden');
    clockEl.classList.add('spinning');
    hours = 0;
    hoursEl.textContent = '00h / 48h';
    statusTextEl.textContent = '48h 快进盯梢：盯紧左下吊顶渗水与左上门洞偷加水！';

    const realKinds = [];
    for (let i = 0; i < targetHazards; i++) {
      realKinds.push(i % 2 === 0 ? 'leak' : 'cheat');
    }
    const shuffledReal = shuffle(realKinds);
    const schedule = [];
    shuffledReal.forEach((kind, idx) => {
      if (idx === 1) schedule.push('evap');
      schedule.push(kind);
    });

    stakeoutTicker = setInterval(() => {
      if (stopped) return;
      hours = Math.min(48, hours + 1);
      hoursEl.textContent = `${String(hours).padStart(2, '0')}h / 48h`;
      progFill.style.width = `${((hours / 48) * 100).toFixed(1)}%`;
      if (hours >= 48 && !activeEvent) {
        cleanupAll();
        cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
      }
    }, 390);

    let eventIdx = 0;
    function queueNextEvent(delayMs) {
      if (stopped || eventIdx >= schedule.length) return;
      const kind = schedule[eventIdx];
      eventIdx += 1;

      const preWarn = kind !== 'evap' && hintArmed ? 500 : 0;
      trackTimeout(() => {
        if (preWarn > 0) {
          hintArmed = false;
          warnBadge.classList.remove('hidden');
          if (kind === 'leak') {
            warnBadge.style.left = '21%';
            warnBadge.style.top = '64%';
            statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.hint, 'mg-mini-ico pixel-sprite')} 对象提醒：盯紧左下卫生间吊顶！`;
          } else {
            warnBadge.style.left = '37%';
            warnBadge.style.top = '34%';
            statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.hint, 'mg-mini-ico pixel-sprite')} 对象提醒：盯紧左上卫生间门洞！`;
          }
          trackTimeout(() => {
            warnBadge.classList.add('hidden');
            triggerStakeoutEvent(kind, () => queueNextEvent(1200 + Math.random() * 700));
          }, 520);
        } else {
          triggerStakeoutEvent(kind, () => queueNextEvent(1200 + Math.random() * 700));
        }
      }, delayMs);
    }

    queueNextEvent(900);
  }

  function clearEventVisuals(neighborExitDelayMs = 0) {
    steamEl.classList.add('hidden');
    leakBtn.classList.remove('show');
    cheatBtn.classList.remove('show');
    neighborEl.classList.remove('angry', 'furious');
    angerMark.classList.add('hidden');
    activeEvent = null;

    if (neighborExitDelayMs > 0) {
      trackTimeout(() => {
        if (!activeEvent || activeEvent.kind !== 'leak') {
          neighborEl.classList.remove('enter');
        }
      }, neighborExitDelayMs);
    } else {
      neighborEl.classList.remove('enter');
    }
  }

  function triggerStakeoutEvent(kind, onDone) {
    if (stopped) return;

    if (kind === 'evap') {
      activeEvent = { kind: 'evap', handled: false };
      steamEl.classList.remove('hidden');
      setWaterVisual(Math.max(7.2, waterLevel - 0.9));
      statusTextEl.textContent = '沉箱水面飘起微弱白汽，楼下空房干爽无异状…';
      trackTimeout(() => {
        clearEventVisuals(0);
        onDone();
      }, 1700);
      return;
    }

    if (kind === 'leak') {
      // 0ms：吊顶出现潮湿水斑并开始滴水，沉箱水位骤降
      activeEvent = { kind: 'leak', handled: false, onDone };
      setWaterVisual(Math.max(3.5, waterLevel - 5.5));
      leakBtn.classList.add('show');
      statusTextEl.innerHTML = `${pxImg(BOSS_ART.g03.leakIco, 'mg-mini-ico pixel-sprite')} 左下吊顶渗水滴落，楼下住户冲进来了！快叫停！`;
      SFX.hollow();

      // +150ms：楼下邻居从右侧快速小跑滑入登场并气急微颤
      trackTimeout(() => {
        if (!activeEvent || activeEvent.kind !== 'leak' || activeEvent.handled) return;
        neighborEl.classList.add('enter', 'angry');
        angerMark.classList.remove('hidden');
      }, 150);

      activeEvent.timeoutId = trackTimeout(() => {
        if (!activeEvent || activeEvent.handled) return;
        activeEvent.handled = true;
        // 超时漏抓：邻居原地剧烈跺脚怒气爆发 420ms 后再扣容错并向右退场
        neighborEl.classList.remove('angry');
        neighborEl.classList.add('furious');
        trackTimeout(() => {
          clearEventVisuals(0);
          setWaterVisual(10.5);
          const failed = triggerMistake('楼下漏水没及时叫停，邻居气炸跺脚！扣 1 点容错');
          if (!failed) onDone();
        }, 420);
      }, 2200);
      return;
    }

    if (kind === 'cheat') {
      activeEvent = { kind: 'cheat', handled: false, onDone };
      cheatBtn.classList.add('show');
      setWaterVisual(Math.min(13.8, waterLevel + 3.2));
      statusTextEl.innerHTML = `${pxImg(BOSS_ART.g01.alert, 'mg-mini-ico pixel-sprite')} 工长从右侧探身提蓝桶偷加水！快抓拍！`;
      SFX.hollow();

      activeEvent.timeoutId = trackTimeout(() => {
        if (!activeEvent || activeEvent.handled) return;
        activeEvent.handled = true;
        clearEventVisuals(0);
        const failed = triggerMistake('工长偷补水成功缩回去了！扣 1 点容错');
        if (!failed) onDone();
      }, 2000);
    }
  }

  function handleStakeoutAction(actionKind) {
    if (stopped || phase !== 'stakeout') return;

    if (!activeEvent || activeEvent.kind === 'evap') {
      triggerMistake('正常蒸发无异常，别草木皆兵！');
      return;
    }

    if (activeEvent.handled) return;

    if (activeEvent.kind === actionKind) {
      activeEvent.handled = true;
      found += 1;
      SFX.hit();
      const nextCb = activeEvent.onDone;

      if (actionKind === 'cheat') {
        flashEl.classList.add('flash');
        setTimeout(() => flashEl.classList.remove('flash'), 260);
        statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.check, 'mg-mini-ico pixel-sprite')} 闪光灯抓拍现行！工长惊慌缩回 (${found}/${targetHazards})`;
        clearEventVisuals(0);
      } else {
        statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.check, 'mg-mini-ico pixel-sprite')} 成功叫停楼下吊顶真漏水！(${found}/${targetHazards})`;
        // 抓停成功：渗水立即消失，住户停顿 350ms 后向右滑出退场
        clearEventVisuals(350);
      }

      setWaterVisual(10.5);
      cb.onProgress(found, mistakes);

      if (found >= targetHazards) {
        cleanupAll();
        cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
      } else if (typeof nextCb === 'function') {
        nextCb();
      }
    } else {
      triggerMistake(actionKind === 'leak' ? '看错啦！这是工长在右侧偷倒水！' : '看错啦！这是左下卫生间吊顶真漏水！');
    }
  }

  btnLeak.addEventListener('click', () => handleStakeoutAction('leak'));
  leakBtn.addEventListener('click', () => handleStakeoutAction('leak'));
  btnCheat.addEventListener('click', () => handleStakeoutAction('cheat'));
  cheatBtn.addEventListener('click', () => handleStakeoutAction('cheat'));

  return {
    useHint: () => {
      if (stopped || hintArmed) return false;
      if (phase === 'fill') {
        statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.hint, 'mg-mini-ico pixel-sprite')} 提示：长按约 1.6 秒，让浅蓝水面停在紧凑绿区中段！`;
        return true;
      }
      hintArmed = true;
      statusTextEl.innerHTML = `${pxImg(BOSS_ART.common.hint, 'mg-mini-ico pixel-sprite')} 已开启对象预警：下次突发前 0.5 秒将亮感叹号！`;
      return true;
    },
    stop: cleanupAll,
  };
}

/* ================= 6. 真·侧光拉影验墙（停靠式轨道灯 + 关主灯开洗墙灯 + 贴美纹纸） ================= */
function mountSideLightWall(container, boss, cb) {
  const targetHazards = Math.min(6, Math.max(4, boss.totalHazards || 5));

  // 为每处瑕疵生成确定性的粗糙手工像素簇数据（零光滑椭圆、零规则几何块）
  const makeDripProfile = () => {
    const len = 14 + Math.floor(Math.random() * 7);
    const pts = [];
    let cx = 0;
    for (let dy = 0; dy < len; dy++) {
      if (dy > 2 && dy < len - 3 && Math.random() < 0.35) {
        cx += Math.random() < 0.5 ? -1 : 1;
        cx = Math.max(-1, Math.min(1, cx));
      }
      pts.push({ dx: cx, dy, w: dy >= len - 3 ? 2 : 1 });
    }
    return pts;
  };
  const makeSandProfile = () => {
    const pits = [];
    const pitCount = 14 + Math.floor(Math.random() * 6);
    for (let i = 0; i < pitCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 7.5;
      pits.push({
        dx: Math.round(Math.cos(a) * r),
        dy: Math.round(Math.sin(a) * r * 0.75),
        w: Math.random() < 0.3 ? 2 : 1,
        alpha: 0.45 + Math.random() * 0.45,
      });
    }
    const scratches = [];
    const scCount = 2 + Math.floor(Math.random() * 3);
    for (let s = 0; s < scCount; s++) {
      scratches.push({
        x0: -6 + Math.floor(Math.random() * 7),
        y0: -4 + s * 3 + Math.floor(Math.random() * 2),
        len: 7 + Math.floor(Math.random() * 5),
        slope: (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.3),
      });
    }
    return { pits, scratches };
  };

  // 随机组合瑕疵种类（不固定每种数量，但至少含 1 处洗墙波浪 + 1 处侧光瑕疵，波浪最多 3 处）
  const kinds = ['wave', Math.random() < 0.5 ? 'drip' : 'sand'];
  let waveCount = 1;
  while (kinds.length < targetHazards) {
    const pool = waveCount < 3 ? ['wave', 'drip', 'drip', 'sand', 'sand'] : ['drip', 'sand'];
    const k = pool[Math.floor(Math.random() * pool.length)];
    if (k === 'wave') waveCount += 1;
    kinds.push(k);
  }

  // 全墙随机不重叠布点（避开左右滑轨与右侧开关/插座）
  const waveAnchors = shuffle([19, 50, 81]);
  let waveSlotIdx = 0;
  const flaws = [];

  const isFarEnough = (x, y) =>
    flaws.every((existing) => Math.hypot(existing.x - x, existing.y - y) >= 16);

  shuffle(kinds).forEach((kind, idx) => {
    let x = 50;
    let y = 50;

    if (kind === 'wave') {
      const baseX = waveAnchors[waveSlotIdx % waveAnchors.length];
      waveSlotIdx += 1;
      x = Math.max(20, Math.min(80, baseX + Math.round((Math.random() - 0.5) * 8)));
      y = 18 + Math.floor(Math.random() * 8); // 18%..25%
    } else {
      for (let attempt = 0; attempt < 40; attempt++) {
        const cx = 20 + Math.floor(Math.random() * 59); // 20%..78%
        const cy = 28 + Math.floor(Math.random() * 49); // 28%..76%
        if (isFarEnough(cx, cy)) {
          x = cx;
          y = cy;
          break;
        }
      }
    }

    const nameMap = {
      wave: '洗墙波浪纹',
      drip: '乳胶漆流坠泪痕',
      sand: '打磨沙眼划痕',
    };

    const item = {
      id: `flaw_${kind}_${idx}`,
      kind,
      name: nameMap[kind],
      x,
      y,
      found: false,
      tapeRot: (Math.random() * 16 - 8).toFixed(1),
    };
    if (kind === 'wave') item.seed = Math.random() * 6.28;
    if (kind === 'drip') item.dripPts = makeDripProfile();
    if (kind === 'sand') item.sandData = makeSandProfile();
    flaws.push(item);
  });

  // 灯光状态机：开局吸顶主灯默认开启（冲平一切阴影），左侧停靠灯待命，顶面洗墙射灯关闭
  let mainLight = true;
  let sideRail = 'left'; // 'left' | 'right' | 'off'
  let lightY = 48; // 18..80 (%)
  let wallWasher = false;

  let found = 0;
  let mistakes = 0;
  let stopped = false;
  let foremanMeddled = false;
  let draggingRail = null;

  const CW = 192;
  const CH = 144;

  container.innerHTML = `
    <div class="mg-sl-wrap">
      <!-- 严格 4:3 紧贴背景墙容器，防坐标漂移 -->
      <div id="mg-sl-stage" class="mg-sl-stage-box main-on">
        <img class="mg-sl-bg pixel-sprite" src="${BOSS_ART.g06.bg}" alt="暖白乳胶漆客厅墙面" />

        <!-- 关主灯后的室内暗调压暗层 -->
        <div class="mg-sl-ambient-dim"></div>

        <!-- 低分辨率 192×144 像素画布层：统一 16-bit 颗粒感绘制粗糙瑕疵与柔和抖动光束 -->
        <canvas id="mg-sl-flaw-canvas" class="mg-sl-px-canvas flaw-layer" width="${CW}" height="${CH}"></canvas>
        <canvas id="mg-sl-light-canvas" class="mg-sl-px-canvas light-layer" width="${CW}" height="${CH}"></canvas>

        <!-- 透明热区与美纹纸标记层 -->
        <div id="mg-sl-flaws" class="mg-sl-flaws"></div>

        <!-- 右侧实景 86 开关热区（点击与底部主灯键完全同步） -->
        <button id="mg-sl-wall-switch" type="button" class="mg-sl-wall-switch" title="点击开关客厅吸顶主灯" aria-label="墙面主灯开关"></button>

        <!-- 右侧下方插座热区（侧光照射时产生微弱正常投影，误贴扣容错） -->
        <button id="mg-sl-wall-socket" type="button" class="mg-sl-wall-socket" aria-label="墙面插座">
          <span id="mg-sl-socket-shadow" class="mg-sl-socket-shadow"></span>
        </button>

        <!-- 左/右极细像素停靠滑轨（点击或拖动任意高度，松手即固定停靠） -->
        <div id="mg-sl-rail-left" class="mg-sl-rail left" title="拖动或点击停靠左侧光灯"></div>
        <div id="mg-sl-rail-right" class="mg-sl-rail right" title="拖动或点击停靠右侧光灯"></div>

        <!-- 便携橙黄强光验墙灯精灵 -->
        <img id="mg-sl-lamp" class="mg-sl-lamp pixel-sprite" src="${BOSS_ART.g06.workLight}" alt="便携强光验墙灯" />

        <!-- 顶部短暂提示浮条（确认贴标 / 工长捣乱 / 误点提示） -->
        <div id="mg-sl-toast" class="mg-sl-toast hidden"></div>
      </div>

      <!-- 底部单手友好三控立体像素按钮栏 -->
      <div class="mg-sl-controls">
        <button id="btn-sl-main" type="button" class="mg-sl-ctrl-btn active">
          <span>💡 主灯：开</span>
        </button>
        <button id="btn-sl-side" type="button" class="mg-sl-ctrl-btn active">
          <span>🔦 侧光：左轨</span>
        </button>
        <button id="btn-sl-wash" type="button" class="mg-sl-ctrl-btn">
          <span>✨ 洗墙：关</span>
        </button>
      </div>
    </div>
  `;

  const stageEl = container.querySelector('#mg-sl-stage');
  const flawCanvas = container.querySelector('#mg-sl-flaw-canvas');
  const lightCanvas = container.querySelector('#mg-sl-light-canvas');
  const flawCtx = flawCanvas.getContext('2d');
  const lightCtx = lightCanvas.getContext('2d');
  const flawsWrap = container.querySelector('#mg-sl-flaws');
  const wallSwitchBtn = container.querySelector('#mg-sl-wall-switch');
  const wallSocketBtn = container.querySelector('#mg-sl-wall-socket');
  const socketShadow = container.querySelector('#mg-sl-socket-shadow');
  const railLeft = container.querySelector('#mg-sl-rail-left');
  const railRight = container.querySelector('#mg-sl-rail-right');
  const lampEl = container.querySelector('#mg-sl-lamp');
  const toastEl = container.querySelector('#mg-sl-toast');
  const btnMain = container.querySelector('#btn-sl-main');
  const btnSide = container.querySelector('#btn-sl-side');
  const btnWash = container.querySelector('#btn-sl-wash');

  // 2x2 Bayer 像素抖动矩阵，让光束边缘与波浪纹自然融入 16-bit 颗粒感
  const BAYER2 = [
    [0.125, 0.625],
    [0.875, 0.375],
  ];

  let toastTimer = null;
  function showMiniToast(html, cls = '', ms = 1900) {
    clearTimeout(toastTimer);
    toastEl.innerHTML = html;
    toastEl.className = `mg-sl-toast ${cls}`;
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
  }

  function calcFlawVisibility(f) {
    if (f.found) return 0;
    if (mainLight) return 0.02;
    if (f.hinted) return 1;

    let vis = 0;

    if (f.kind === 'wave') {
      if (wallWasher) vis = Math.max(vis, 1);
      if (sideRail !== 'off') {
        const dy = Math.abs(lightY - f.y);
        if (dy <= 44) vis = Math.max(vis, Math.max(0.38, 1 - dy / 48) * 0.85);
      }
      return Math.min(1, vis);
    }

    // 流坠 / 沙眼：大幅拓宽侧光纵向与横向覆盖，且开启洗墙灯时中上部瑕疵也可辨认，彻底杜绝盲区
    if (sideRail !== 'off') {
      const dy = Math.abs(lightY - f.y);
      if (dy <= 48) {
        const vScore = Math.max(0.32, 1 - dy / 52);
        const closerSide = f.x <= 50 ? 'left' : 'right';
        const sideBoost = sideRail === closerSide ? 1.15 : 0.82;
        vis = Math.max(vis, vScore * sideBoost);
      }
    }
    if (wallWasher && f.y <= 58) {
      vis = Math.max(vis, 0.58);
    }
    return Math.min(1, vis);
  }

  function renderPixelLayers() {
    // 1. 绘制 192×144 大范围柔和像素抖动光束（广角侧光 + 宽幅重叠洗墙射灯，无盲区、无硬切边）
    const lImg = lightCtx.createImageData(CW, CH);
    const lData = lImg.data;

    if (!mainLight) {
      const lampX = sideRail === 'left' ? 12 : CW - 12;
      const lampY = Math.round((lightY / 100) * CH);
      const washerXs = [Math.round(0.18 * CW), Math.round(0.50 * CW), Math.round(0.82 * CW)];

      for (let y = 0; y < CH; y++) {
        for (let x = 0; x < CW; x++) {
          let lum = 0;

          // 侧光广角低角度照射（覆盖全墙宽度与大片纵向区域）
          if (sideRail !== 'off') {
            const dx = sideRail === 'left' ? x - lampX : lampX - x;
            if (dx >= -4) {
              const dist = Math.hypot(dx * 0.82, (y - lampY) * 0.92);
              const spread = 32 + Math.max(0, dx) * 0.64;
              const angFall = Math.exp(-Math.pow((y - lampY) / spread, 2) * 1.15);
              const distFall = Math.max(0, 1 - dist / 245);
              lum = Math.max(lum, angFall * Math.pow(distFall, 1.35) * 0.84);
            }
          }

          // 顶面 3 盏宽幅洗墙射灯（光锥自然重叠，覆盖上中墙面无暗缝）
          if (wallWasher && y >= 6 && y <= 116) {
            const dy = y - 6;
            const vFall = Math.max(0, 1 - dy / 110);
            for (let i = 0; i < 3; i++) {
              const wx = washerXs[i];
              const halfW = 20 + dy * 0.58;
              const hFall = Math.exp(-Math.pow((x - wx) / halfW, 2) * 1.25);
              lum = Math.max(lum, hFall * Math.pow(vFall, 1.15) * 0.74);
            }
          }

          if (lum > 0.03) {
            // 轻微 2x2 像素抖动量化，保留复古 16-bit 颗粒感
            const b = BAYER2[y & 1][x & 1];
            const steps = 6;
            const q = Math.floor(lum * steps + b * 0.65) / steps;
            if (q > 0) {
              const idx = (y * CW + x) * 4;
              lData[idx] = 255;
              lData[idx + 1] = 238;
              lData[idx + 2] = 172;
              lData[idx + 3] = Math.min(200, Math.round(q * 220));
            }
          }
        }
      }
    }
    lightCtx.putImageData(lImg, 0, 0);

    // 2. 在 192×144 像素画布绘制粗糙真实且高对比的油工瑕疵（multiply 混合，无圆角块、无描边）
    flawCtx.clearRect(0, 0, CW, CH);
    const shadowDir = sideRail === 'right' ? -1 : 1;

    flaws.forEach((f) => {
      if (f.found) return;
      const vis = calcFlawVisibility(f);
      if (vis < 0.08) return;

      const fx = Math.round((f.x / 100) * CW);
      const fy = Math.round((f.y / 100) * CH);

      if (f.kind === 'wave') {
        // 腻子批刮波浪纹：横向宽幅明暗起伏 + 高对比暖棕沟壑阴影
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -19; dx <= 19; dx++) {
            const px = fx + dx;
            const py = fy + dy;
            if (px < 0 || px >= CW || py < 0 || py >= CH) continue;
            const envX = Math.max(0, 1 - Math.abs(dx) / 20);
            const envY = Math.max(0, 1 - Math.abs(dy) / 7);
            const wave = Math.sin(dx * 0.34 + f.seed + dy * 0.45) * 0.5 + 0.5;
            const val = wave * envX * envY * vis;
            if (val > BAYER2[py & 1][px & 1] * 0.28) {
              flawCtx.fillStyle = `rgba(54, 34, 16, ${Math.min(0.88, val * 0.85).toFixed(2)})`;
              flawCtx.fillRect(px, py, 1, 1);
            }
          }
        }
      } else if (f.kind === 'drip') {
        // 乳胶漆流坠泪痕：歪斜扭曲垂流漆痕 + 干涸边缘 + 清晰背光侧拉影
        const topY = fy - Math.floor(f.dripPts.length / 2);
        f.dripPts.forEach((pt, i) => {
          const px = fx + pt.dx;
          const py = topY + pt.dy;
          const isBead = i >= f.dripPts.length - 3;
          // 漆瘤本体
          flawCtx.fillStyle = `rgba(98, 68, 38, ${Math.min(0.82, vis * (isBead ? 0.78 : 0.56)).toFixed(2)})`;
          flawCtx.fillRect(px, py, pt.w + (isBead ? 1 : 0), 1);
          // 背光侧清晰拉影（随灯在左/右动态换侧）
          flawCtx.fillStyle = `rgba(42, 24, 10, ${Math.min(0.92, vis * (isBead ? 0.92 : 0.78)).toFixed(2)})`;
          flawCtx.fillRect(px + shadowDir * pt.w, py, isBead ? 2 : 1, 1);
          if (isBead) {
            flawCtx.fillStyle = `rgba(42, 24, 10, ${Math.min(0.72, vis * 0.68).toFixed(2)})`;
            flawCtx.fillRect(px + shadowDir, py + 1, 2, 1);
          }
        });
      } else if (f.kind === 'sand') {
        // 打磨沙眼与砂纸划痕：高对比密集凹坑簇 + 清晰斜向砂纸刮痕
        f.sandData.pits.forEach((p) => {
          const px = fx + p.dx;
          const py = fy + p.dy;
          flawCtx.fillStyle = `rgba(45, 26, 12, ${Math.min(0.92, vis * p.alpha * 0.95).toFixed(2)})`;
          flawCtx.fillRect(px, py, p.w, p.alpha > 0.72 ? 2 : 1);
          if (p.alpha > 0.6) {
            flawCtx.fillStyle = `rgba(78, 50, 26, ${Math.min(0.65, vis * 0.55).toFixed(2)})`;
            flawCtx.fillRect(px + shadowDir, py + 1, 1, 1);
          }
        });
        f.sandData.scratches.forEach((sc) => {
          for (let k = 0; k < sc.len; k++) {
            const sx = fx + sc.x0 + k;
            const sy = fy + sc.y0 + Math.round(k * sc.slope);
            if ((k + sc.x0) % 5 === 0) continue; // 自然断续刮痕感
            flawCtx.fillStyle = `rgba(56, 34, 16, ${Math.min(0.85, vis * 0.78).toFixed(2)})`;
            flawCtx.fillRect(sx, sy, 1, 1);
          }
        });
      }
    });
  }

  // 构建 4 处透明点击热区（>=44×44px，贴标后展示黄色撕口美纹纸）
  const flawMap = new Map();
  flaws.forEach((f) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mg-sl-flaw flaw-${f.kind}`;
    btn.style.left = `${f.x}%`;
    btn.style.top = `${f.y}%`;
    btn.setAttribute('aria-label', '检查墙面瑕疵');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (stopped || f.found) return;

      if (mainLight) {
        triggerWallMistake('吸顶主灯太亮把阴影冲平了！先关主灯再用侧光查！');
        return;
      }

      // 只要关了主灯，点中瑕疵即视为选择正确，贴上撕口美纹纸标记！
      f.found = true;
      found += 1;
      SFX.hit();
      btn.classList.remove('hinted');
      btn.classList.add('found');
      btn.innerHTML = `<img class="mg-sl-tape pixel-sprite" src="${BOSS_ART.g06.tape}" alt="美纹纸" style="--tape-rot:${f.tapeRot}deg;" />`;
      renderPixelLayers();
      showMiniToast(`${pxImg(BOSS_ART.common.check, 'mg-mini-ico pixel-sprite')} 已贴标：${f.name}`, 'ok', 1600);
      cb.onProgress(found, mistakes);

      // 工长捣乱小演出：揪出第 2 处瑕疵时，强制把主灯重新拍亮一次！
      if (found === 2 && !foremanMeddled && found < targetHazards) {
        foremanMeddled = true;
        setTimeout(() => {
          if (stopped) return;
          mainLight = true;
          SFX.click();
          syncLighting();
          showMiniToast(
            `<img class="mg-sl-foreman-mini pixel-sprite" src="${BOSS_ART.common.foreman}" alt="" /><span>工长：“关啥灯啊乌漆麻黑的，开大灯看多亮堂！”</span>`,
            'foreman',
            2800
          );
        }, 420);
      }

      if (found >= targetHazards) {
        stopped = true;
        cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
      }
    });

    flawsWrap.appendChild(btn);
    flawMap.set(f.id, { flaw: f, btn });
  });

  function triggerWallMistake(msg) {
    mistakes += 1;
    SFX.wrong();
    stageEl.classList.add('wrong');
    setTimeout(() => stageEl.classList.remove('wrong'), 320);
    showMiniToast(`${pxImg(BOSS_ART.common.cross, 'mg-mini-ico pixel-sprite')} ${msg}`, 'bad', 1900);
    cb.onProgress(found, mistakes);
    if (mistakes >= boss.maxMistakes) {
      stopped = true;
      cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
    }
  }

  function syncLighting() {
    stageEl.classList.toggle('main-on', mainLight);
    stageEl.classList.toggle('main-off', !mainLight);

    btnMain.classList.toggle('active', mainLight);
    btnMain.innerHTML = `<span>💡 主灯：${mainLight ? '开' : '关'}</span>`;

    const sideLabel = sideRail === 'left' ? '左轨' : sideRail === 'right' ? '右轨' : '关';
    btnSide.classList.toggle('active', sideRail !== 'off');
    btnSide.innerHTML = `<span>🔦 侧光：${sideLabel}</span>`;

    btnWash.classList.toggle('active', wallWasher);
    btnWash.innerHTML = `<span>✨ 洗墙：${wallWasher ? '开' : '关'}</span>`;

    if (sideRail === 'off') {
      lampEl.classList.add('hidden');
    } else {
      lampEl.classList.remove('hidden');
      lampEl.style.top = `${lightY}%`;
      lampEl.classList.toggle('on-left', sideRail === 'left');
      lampEl.classList.toggle('on-right', sideRail === 'right');
    }

    const showSockShadow = !mainLight && sideRail !== 'off' && Math.abs(lightY - 80) <= 35;
    socketShadow.style.opacity = showSockShadow ? '0.45' : '0';
    socketShadow.style.transform = sideRail === 'left' ? 'translateX(4px)' : 'translateX(-4px)';

    renderPixelLayers();
  }

  // 滑轨拖动/点按停靠逻辑
  function dockLampOnRail(side, clientY) {
    if (stopped) return;
    const rect = stageEl.getBoundingClientRect();
    const pct = ((clientY - rect.top) / rect.height) * 100;
    lightY = Math.max(18, Math.min(80, Math.round(pct)));
    sideRail = side;
    syncLighting();
  }

  [
    [railLeft, 'left'],
    [railRight, 'right'],
  ].forEach(([railEl, side]) => {
    railEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      draggingRail = side;
      dockLampOnRail(side, e.clientY);
      SFX.click();
    });
  });

  stageEl.addEventListener('pointermove', (e) => {
    if (!draggingRail || stopped) return;
    dockLampOnRail(draggingRail, e.clientY);
  });
  window.addEventListener('pointerup', () => {
    draggingRail = null;
  });

  // 墙面实景 86 开关热区 <-> 底部主灯开关同步
  const toggleMainLight = (e) => {
    if (e) e.stopPropagation();
    if (stopped) return;
    mainLight = !mainLight;
    SFX.click();
    syncLighting();
  };
  wallSwitchBtn.addEventListener('click', toggleMainLight);
  btnMain.addEventListener('click', toggleMainLight);

  // 底部侧光切换（左轨 -> 右轨 -> 关 -> 左轨）
  btnSide.addEventListener('click', () => {
    if (stopped) return;
    sideRail = sideRail === 'left' ? 'right' : sideRail === 'right' ? 'off' : 'left';
    SFX.click();
    syncLighting();
  });

  // 底部洗墙射灯开关
  btnWash.addEventListener('click', () => {
    if (stopped) return;
    wallWasher = !wallWasher;
    SFX.click();
    syncLighting();
  });

  // 误点插座扣容错
  wallSocketBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (stopped) return;
    triggerWallMistake('那是正常插座投影，别乱贴美纹纸！');
  });

  // 误点干净墙面扣容错
  stageEl.addEventListener('click', (e) => {
    if (stopped) return;
    if (e.target.closest('button') || e.target.closest('.mg-sl-rail')) return;
    if (mainLight) {
      triggerWallMistake('吸顶主灯太亮把阴影冲平了！先关主灯再用侧光查！');
    } else {
      triggerWallMistake('这块墙面很平整，别乱贴美纹纸！');
    }
  });

  syncLighting();

  return {
    useHint: () => {
      if (stopped) return false;
      const target = flaws.find((f) => !f.found && !f.hinted) || flaws.find((f) => !f.found);
      if (!target) return false;
      target.hinted = true;
      // 提示时自动帮玩家关主灯并把对应验墙灯打到该瑕疵位置，且金圈持续保留直至贴标
      mainLight = false;
      if (target.kind === 'wave') {
        wallWasher = true;
      } else {
        sideRail = target.x <= 50 ? 'left' : 'right';
        lightY = Math.max(18, Math.min(80, Math.round(target.y)));
      }
      syncLighting();
      const entry = flawMap.get(target.id);
      if (entry) {
        entry.btn.classList.add('hinted');
      }
      const msg =
        target.kind === 'wave'
          ? `已帮你打亮洗墙灯！点选金圈处的【${target.name}】贴标！`
          : `已帮你把侧光对准【${target.name}】！点选金圈处贴标！`;
      showMiniToast(`${pxImg(BOSS_ART.common.hint, 'mg-mini-ico pixel-sprite')} ${msg}`, 'hint', 2800);
      return true;
    },
    stop: () => {
      stopped = true;
      clearTimeout(toastTimer);
    },
  };
}

/* ================= 4. 响鼓锤敲砖辨空鼓（无缝 3×3 像素瓷砖墙 + 真实录音 AudioBuffer 辨砖） ================= */
function mountHollowHammer(container, boss, cb) {
  preloadTileAudioBuffers();

  let mode = 'knock'; // knock | flag
  let silentAssist = false; // 默认关闭：100% 纯靠听觉+震动辨砖
  let found = 0;
  let mistakes = 0;
  let stopped = false;

  const tiles = shuffle([
    ...Array.from({ length: boss.totalHazards }, (_, i) => ({ id: `t_h_${i}`, isHazard: true, flagged: false })),
    ...Array.from({ length: 9 - boss.totalHazards }, (_, i) => ({ id: `t_s_${i}`, isHazard: false, flagged: false })),
  ]);

  container.innerHTML = `
    <div class="mg-hammer-wrap">
      <div class="mg-audio-bar">
        <div class="mg-audio-left">
          <span class="mg-audio-tip">🔊 请开声音辨砖</span>
          <button type="button" id="btn-sample-solid" class="mg-sample-btn">🔈 听实心</button>
          <button type="button" id="btn-sample-hollow" class="mg-sample-btn">🔈 听空鼓</button>
        </div>
        <button type="button" id="btn-silent-assist" class="mg-assist-toggle" aria-pressed="false" title="静音环境下可手动开启极简声波辅助">
          🔇 静音辅助
        </button>
      </div>

      <div class="mg-mode-bar">
        <button type="button" id="btn-mode-knock" class="mg-mode-btn active">
          ${pxImg(BOSS_ART.g04.hammer)}
          <span>敲砖听声</span>
        </button>
        <button type="button" id="btn-mode-flag" class="mg-mode-btn">
          ${pxImg(BOSS_ART.common.flag)}
          <span>标记空鼓砖</span>
        </button>
      </div>

      <div class="mg-tile-wall-frame">
        <div id="mg-tile-grid" class="mg-tile-wall"></div>
        <img id="mg-hammer-fx" class="mg-hammer-fx pixel-sprite" src="${BOSS_ART.g04.hammer}" alt="" />
      </div>
    </div>
  `;

  const btnSampleSolid = container.querySelector('#btn-sample-solid');
  const btnSampleHollow = container.querySelector('#btn-sample-hollow');
  const btnAssist = container.querySelector('#btn-silent-assist');
  const btnKnock = container.querySelector('#btn-mode-knock');
  const btnFlag = container.querySelector('#btn-mode-flag');
  const grid = container.querySelector('#mg-tile-grid');
  const hammerFx = container.querySelector('#mg-hammer-fx');

  btnSampleSolid.addEventListener('click', () => {
    playTileKnockSound('solid');
    tryVibrate(15);
  });
  btnSampleHollow.addEventListener('click', () => {
    playTileKnockSound('hollow');
    tryVibrate([35, 30, 25]);
  });

  btnAssist.addEventListener('click', () => {
    silentAssist = !silentAssist;
    btnAssist.classList.toggle('active', silentAssist);
    btnAssist.setAttribute('aria-pressed', String(silentAssist));
    btnAssist.textContent = silentAssist ? '〰️ 静音辅助:开' : '🔇 静音辅助';
    SFX.click();
  });

  btnKnock.addEventListener('click', () => {
    mode = 'knock';
    btnKnock.classList.add('active');
    btnFlag.classList.remove('active');
  });
  btnFlag.addEventListener('click', () => {
    mode = 'flag';
    btnFlag.classList.add('active');
    btnKnock.classList.remove('active');
  });

  function playHammerSwingOn(tileBtn) {
    const wallRect = grid.getBoundingClientRect();
    const tileRect = tileBtn.getBoundingClientRect();
    const cx = tileRect.left - wallRect.left + tileRect.width * 0.56;
    const cy = tileRect.top - wallRect.top + tileRect.height * 0.42;
    hammerFx.style.left = `${cx}px`;
    hammerFx.style.top = `${cy}px`;
    hammerFx.classList.remove('swing');
    void hammerFx.offsetWidth;
    hammerFx.classList.add('swing');
  }

  function spawnTapSpark(tileBtn, isHazard) {
    // 所有砖块统一播放完全一致的微小白色敲击火花（零画面剧透）
    const spark = document.createElement('span');
    spark.className = 'mg-tap-spark';
    tileBtn.appendChild(spark);
    setTimeout(() => spark.remove(), 220);

    // 仅当玩家手动开启“静音辅助”时，额外扩散极简像素声波环
    if (silentAssist) {
      const wave = document.createElement('span');
      wave.className = `mg-assist-wave ${isHazard ? 'hollow' : 'solid'}`;
      tileBtn.appendChild(wave);
      setTimeout(() => wave.remove(), isHazard ? 680 : 320);
    }
  }

  const tileEls = new Map();
  tiles.forEach((tile, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mg-wall-tile';
    btn.setAttribute('aria-label', `瓷砖 ${idx + 1}`);
    btn.innerHTML = `<img class="mg-wall-tile-bg pixel-sprite" src="${BOSS_ART.g04.tileIntact}" alt="" />`;

    btn.addEventListener('click', () => {
      if (stopped || tile.flagged) return;

      if (mode === 'knock') {
        // 严格视觉一致：绝不改变砖面贴图、颜色或显示文字提示！仅播真实敲砖录音 + 统一敲击动效
        playHammerSwingOn(btn);
        spawnTapSpark(btn, tile.isHazard);
        if (tile.isHazard) {
          playTileKnockSound('hollow');
          tryVibrate([35, 30, 25]);
        } else {
          playTileKnockSound('solid');
          tryVibrate(15);
        }
      } else {
        tile.flagged = true;
        if (tile.isHazard) {
          found += 1;
          SFX.hit();
          btn.classList.remove('hinted');
          btn.classList.add('hit');
          btn.innerHTML = `
            <img class="mg-wall-tile-bg pixel-sprite" src="${BOSS_ART.g04.tileHollow}" alt="" />
            <img class="mg-tile-stamp pixel-sprite" src="${BOSS_ART.common.flag}" alt="已标空鼓" />
          `;
          cb.onProgress(found, mistakes);
          if (found >= boss.totalHazards) {
            stopped = true;
            cb.onComplete({ foundCount: found, totalHazards: boss.totalHazards, mistakes, timedOut: false });
          }
        } else {
          mistakes += 1;
          SFX.wrong();
          btn.classList.add('wrong');
          btn.innerHTML = `
            <img class="mg-wall-tile-bg pixel-sprite" src="${BOSS_ART.g04.tileSolid}" alt="" />
            <img class="mg-tile-stamp pixel-sprite" src="${BOSS_ART.common.cross}" alt="误标实心" />
          `;
          cb.onProgress(found, mistakes);
          if (mistakes >= boss.maxMistakes) {
            stopped = true;
            cb.onComplete({ foundCount: found, totalHazards: boss.totalHazards, mistakes, timedOut: false });
          }
        }
      }
    });

    tileEls.set(tile.id, { tile, btn });
    grid.appendChild(btn);
  });

  return {
    useHint: () => {
      if (stopped) return false;
      for (const { tile, btn } of tileEls.values()) {
        if (tile.isHazard && !tile.flagged && !btn.classList.contains('hinted')) {
          btn.classList.add('hinted');
          setTimeout(() => btn.classList.remove('hinted'), 2200);
          return true;
        }
      }
      return false;
    },
    stop: () => {
      stopped = true;
    },
  };
}

/* ================= 5. 靠尺贴墙查缝隙平整度（放大版动态液泡水平靠尺特写） ================= */
function mountRulerGap(container, boss, cb) {
  const targetHazards = Math.min(3, Math.max(1, boss.totalHazards || 3));
  const wallNames = ['客厅踢脚线底', '玄关鞋柜位', '阳台门框侧', '次卧入户门洞', '餐厅大白墙'];

  const hazardIndices = new Set(shuffle([0, 1, 2, 3, 4]).slice(0, targetHazards));
  const walls = wallNames.map((name, idx) => {
    const isHazard = hazardIndices.has(idx);
    // 平整墙面：液泡停在 49.0% ~ 51.0%（两条黑线之内）
    // 超标墙面：液泡明显压过红线（左侧 39.2%~41.0% 或右侧 59.0%~60.8%）
    const dir = Math.random() < 0.5 ? -1 : 1;
    const bubblePct = isHazard
      ? Number((50 + dir * (9.2 + Math.random() * 1.6)).toFixed(1))
      : Number((50 + (Math.random() - 0.5) * 2.0).toFixed(1));
    return {
      id: `wall_${idx}`,
      name,
      isHazard,
      bubblePct,
      visited: idx === 0,
      flagged: false,
    };
  });

  let activeIdx = 0;
  let stopped = false;

  container.innerHTML = `
    <div class="mg-level-wrap">
      <div id="mg-wall-tabs" class="mg-wall-tabs">
        ${walls
          .map(
            (w, i) => `
            <button type="button" class="mg-wall-tab ${i === 0 ? 'active visited' : ''}" data-idx="${i}">
              <span class="mg-wall-tab-name">${w.name}</span>
              <img class="mg-wall-tab-flag pixel-sprite hidden" src="${BOSS_ART.common.flag}" alt="" />
            </button>
          `
          )
          .join('')}
      </div>

      <div class="mg-level-stage">
        <div class="mg-wall-surface">
          <span id="mg-wall-curr-label" class="mg-wall-curr-label">当前贴靠：${walls[0].name}</span>
          <img id="mg-wall-gap" class="mg-wall-gap pixel-sprite" src="${BOSS_ART.g05.lightGap}" alt="" />
        </div>

        <div class="mg-ruler-closeup">
          <img class="mg-ruler-img pixel-sprite" src="${BOSS_ART.g05.spiritLevel}" alt="水平靠尺特写" />
          <img id="mg-level-bubble" class="mg-level-bubble pixel-sprite" src="${BOSS_ART.g05.bubble}" alt="水平液泡" style="left:50%;" />
        </div>

        <div class="mg-level-legend">
          <span>■ 黑线内=平整合格</span>
          <span class="red-leg">■ 压红线/透光=超标</span>
        </div>
      </div>

      <div class="mg-level-actions">
        <button id="btn-level-flag" type="button" class="btn-pixel-amber mg-level-btn">
          ${pxImg(BOSS_ART.common.flag, 'mg-btn-ico pixel-sprite')}
          <span>标为超标</span>
        </button>
        <button id="btn-level-submit" type="button" class="btn-pixel-primary mg-level-btn">
          ${pxImg(BOSS_ART.common.check, 'mg-btn-ico pixel-sprite')}
          <span>确认验收</span>
        </button>
      </div>
    </div>
  `;

  const tabsWrap = container.querySelector('#mg-wall-tabs');
  const currLabel = container.querySelector('#mg-wall-curr-label');
  const gapImg = container.querySelector('#mg-wall-gap');
  const bubbleImg = container.querySelector('#mg-level-bubble');
  const btnFlag = container.querySelector('#btn-level-flag');
  const btnSubmit = container.querySelector('#btn-level-submit');

  function syncWallView(idx) {
    activeIdx = idx;
    const w = walls[idx];
    w.visited = true;

    currLabel.textContent = `当前贴靠：${w.name}`;
    // 液体阻尼滑动到目标偏移位
    bubbleImg.style.left = `${w.bubblePct}%`;
    gapImg.classList.toggle('show', w.isHazard);

    tabsWrap.querySelectorAll('.mg-wall-tab').forEach((tab, i) => {
      tab.classList.toggle('active', i === idx);
      tab.classList.toggle('visited', walls[i].visited);
      tab.classList.toggle('flagged', walls[i].flagged);
      const fl = tab.querySelector('.mg-wall-tab-flag');
      if (fl) fl.classList.toggle('hidden', !walls[i].flagged);
    });

    btnFlag.classList.toggle('is-flagged', w.flagged);
    btnFlag.innerHTML = w.flagged
      ? `${pxImg(BOSS_ART.common.flag, 'mg-btn-ico pixel-sprite')}<span>已标超标 (取消)</span>`
      : `${pxImg(BOSS_ART.common.flag, 'mg-btn-ico pixel-sprite')}<span>标为超标</span>`;
  }

  tabsWrap.querySelectorAll('.mg-wall-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (stopped) return;
      SFX.click();
      syncWallView(Number(tab.dataset.idx));
    });
  });

  btnFlag.addEventListener('click', () => {
    if (stopped) return;
    const w = walls[activeIdx];
    w.flagged = !w.flagged;
    SFX.click();
    syncWallView(activeIdx);
    const flaggedCount = walls.filter((x) => x.flagged).length;
    cb.onProgress(Math.min(targetHazards, flaggedCount), 0);
  });

  btnSubmit.addEventListener('click', () => {
    if (stopped) return;
    stopped = true;
    btnFlag.disabled = true;
    btnSubmit.disabled = true;

    let foundCount = 0;
    let mistakes = 0;

    walls.forEach((w, i) => {
      const tab = tabsWrap.querySelector(`.mg-wall-tab[data-idx="${i}"]`);
      if (w.isHazard && w.flagged) {
        foundCount += 1;
        tab.classList.add('hit');
      } else if (!w.isHazard && w.flagged) {
        mistakes += 1;
        tab.classList.add('wrong');
      } else if (w.isHazard && !w.flagged) {
        tab.classList.add('missed');
      }
    });

    if (foundCount >= targetHazards && mistakes === 0) SFX.hit();
    else SFX.wrong();

    cb.onProgress(foundCount, mistakes);
    cb.onComplete({ foundCount, totalHazards: targetHazards, mistakes, timedOut: false });
  });

  // 初始切入第一面墙的液泡滑动动画
  requestAnimationFrame(() => syncWallView(0));

  return {
    useHint: () => {
      if (stopped) return false;
      const idx = walls.findIndex((w, i) => {
        const tab = tabsWrap.querySelector(`.mg-wall-tab[data-idx="${i}"]`);
        return w.isHazard && !w.flagged && tab && !tab.classList.contains('hinted');
      });
      if (idx === -1) return false;
      const tab = tabsWrap.querySelector(`.mg-wall-tab[data-idx="${idx}"]`);
      tab.classList.add('hinted');
      syncWallView(idx);
      return true;
    },
    stop: () => {
      stopped = true;
    },
  };
}

/* ================= 7. 竣工结算单逐条找茬（动态账单引擎 + 原始清单核对便签 + 纸质夹板结算单） ================= */
function buildDynamicBillScenario(boss) {
  const ledger = boss.playerLedger || null;

  // 若来自主流程真实对局，读取玩家真实 tags / purchasedUpgradeIds / completedBossStages；
  // 否则（如 boss-demo.html 独立试玩）随机抽取一套自洽的“本局模拟业主档案”
  if (ledger) {
    const tags = new Set(ledger.tags || []);
    const upgs = new Set(ledger.purchasedUpgradeIds || []);
    const bosses = new Set(ledger.completedBossStages || []);

    const didCeiling = tags.has('ceiling_craft_standard');
    const selfHardware = !upgs.has('upg_s9_soft_close_hardware');
    const didEpoxy = upgs.has('upg_s6_epoxy_grout');
    const passedTileOrPaint = bosses.has(7) || bosses.has(8) || bosses.size >= 1;

    const facts = [
      '户型面积：90平 两室一厅（卫生间约 5㎡）',
      didCeiling ? '已做：客厅简约边吊（按约定面积结算）' : '未做：客厅复杂双眼皮吊顶（已明确跳过）',
      selfHardware ? '自购：全屋柜门五金配件已自行网购' : '已加：全屋阻尼五金升级（已签单）',
      '瓷砖铺贴：主合同已约定“包辅料包人工”',
      passedTileOrPaint ? '前置验收：空鼓砖/墙面瑕疵均由工长免费整改' : '前期约定：施工瑕疵返工费用由施工方承担',
    ];

    // 类型 A（无中生有项）
    const sneakyA = !didCeiling
      ? { title: '客厅双眼皮石膏吊顶', spec: '28㎡', price: 3200, roast: '你本局压根没做复杂吊顶！' }
      : selfHardware
      ? { title: '全屋柜门五金代购费', spec: '1批', price: 1180, roast: '五金明明是你自己网购的！' }
      : { title: '全屋地暖回填找平施工', spec: '90平', price: 2600, roast: '你本局根本没装全屋地暖！' };

    // 类型 B1（面积数量离谱虚报，以 90平 为锚点）
    const sneakyB1 = shuffle([
      { title: '卫生间防水涂刷工程', spec: '68㎡', price: 2850, roast: '90平 房子哪来 68㎡ 卫生间！' },
      { title: '全屋实木踢脚线安装', spec: '195米', price: 2340, roast: '90平 套内哪来 195 米踢脚线！' },
      { title: '全屋墙面乳胶漆涂刷', spec: '480㎡', price: 3800, roast: '90平 墙面面积虚报快翻倍了！' },
    ])[0];

    // 类型 B2（拆项重复收费 或 前置验收赖账返工费）
    const sneakyB2 = passedTileOrPaint
      ? { title: '空鼓瓷砖二次砸拆返工', spec: '3处', price: 1200, roast: '施工空鼓返工还好意思找业主收钱！' }
      : { title: '瓷砖抹灰贴砖附加人工', spec: '1项', price: 1500, roast: '主项已包辅料人工，纯属拆项重复收费！' };

    // 3 条正规合理项（与 90平 户型和玩家真实决定完全一致）
    const legitItems = [
      { title: '全屋瓷砖铺贴（包辅料人工）', spec: '64㎡', price: 5120, okNote: '主合同已签约项目，面积合理' },
      { title: '90平 全屋建筑垃圾外运清运', spec: '1车', price: 1100, okNote: '物业正规清运凭证项' },
      didEpoxy
        ? { title: '厨卫环氧彩砂美缝施工', spec: '1项', price: 1650, okNote: '你本局已加装的正规项目' }
        : { title: '全屋水电验收合格节点尾款', spec: '1项', price: 4200, okNote: '按节点验收结算的正规尾款' },
    ];

    return {
      facts,
      rows: shuffle([
        ...legitItems.map((x, i) => ({ id: `legit_${i}`, ...x, isHazard: false, done: false })),
        ...[sneakyA, sneakyB1, sneakyB2].map((x, i) => ({ id: `sneaky_${i}`, ...x, isHazard: true, done: false })),
      ]),
    };
  }

  // 独立 Demo 模式：随机抽取一套“本局模拟业主档案”
  const demoProfiles = [
    {
      facts: [
        '户型面积：90平 两室一厅（卫生间约 5㎡）',
        '未做项目：拒绝了客厅双眼皮复杂吊顶',
        '自购项目：全屋柜门五金配件已自购',
        '合同约定：全屋瓷砖铺贴“包辅料包人工”',
        '前期验收：曾抓出 3 处空鼓砖，工长应免费返工',
      ],
      legit: [
        { title: '全屋瓷砖铺贴（包辅料人工）', spec: '64㎡', price: 5120 },
        { title: '90平 全屋垃圾正规外运清运', spec: '1车', price: 1100 },
        { title: '全屋水电验收合格尾款', spec: '1项', price: 4200 },
      ],
      sneaky: [
        { title: '客厅双眼皮石膏吊顶', spec: '28㎡', price: 3200, roast: '你根本没做双眼皮吊顶！' },
        { title: '卫生间防水涂刷工程', spec: '68㎡', price: 2850, roast: '90平 房子哪来 68㎡ 卫生间！' },
        { title: '空鼓瓷砖二次砸拆返工', spec: '3处', price: 1200, roast: '空鼓返工还好意思找业主收钱！' },
      ],
    },
    {
      facts: [
        '户型面积：90平 两室一厅（厨房+客厅常规面积）',
        '未做项目：未安装全屋地暖与新风系统',
        '合同约定：全屋瓷砖铺贴“包辅料包人工”',
        '前期验收：强光验墙抓出流坠，约定工长免费补漆',
        '已做项目：卫生间闭水防水（常规涂刷约 18㎡）',
      ],
      legit: [
        { title: '全屋瓷砖铺贴（包辅料人工）', spec: '62㎡', price: 4960 },
        { title: '卫生间防水涂刷工程', spec: '18㎡', price: 1080 },
        { title: '定制柜安装调试尾款', spec: '1项', price: 1800 },
      ],
      sneaky: [
        { title: '全屋地暖回填找平保护', spec: '90平', price: 2600, roast: '你压根没装全屋地暖！' },
        { title: '全屋实木踢脚线安装', spec: '195米', price: 2340, roast: '90平 房子哪来 195 米踢脚线！' },
        { title: '墙面流坠二次打磨补漆', spec: '1项', price: 980, roast: '刷漆流坠是施工责任，凭啥业主买单！' },
      ],
    },
    {
      facts: [
        '户型面积：90平 两室一厅（墙面实涂约 220㎡）',
        '自购项目：全屋柜门五金与拉手均已业主自购',
        '合同约定：全屋瓷砖铺贴“包辅料包人工”',
        '已做项目：厨卫防霉美缝、垃圾正规清运',
      ],
      legit: [
        { title: '全屋瓷砖铺贴（包辅料人工）', spec: '65㎡', price: 5200 },
        { title: '厨卫防霉美缝材料人工', spec: '1项', price: 1680 },
        { title: '90平 全屋垃圾外运清运', spec: '1车', price: 1100 },
      ],
      sneaky: [
        { title: '全屋柜门五金代购差价', spec: '1批', price: 1180, roast: '五金明明是你自己网购的！' },
        { title: '全屋墙面乳胶漆涂刷', spec: '480㎡', price: 3800, roast: '90平 墙面虚报 480㎡ 快翻倍了！' },
        { title: '瓷砖抹灰贴砖附加人工', spec: '1项', price: 1500, roast: '主项已包辅料人工，纯属拆项重复收费！' },
      ],
    },
  ];

  const picked = demoProfiles[Math.floor(Math.random() * demoProfiles.length)];
  return {
    facts: picked.facts,
    rows: shuffle([
      ...picked.legit.map((x, i) => ({ id: `legit_${i}`, ...x, isHazard: false, done: false })),
      ...picked.sneaky.map((x, i) => ({ id: `sneaky_${i}`, ...x, isHazard: true, done: false })),
    ]),
  };
}

function mountBillAudit(container, boss, cb) {
  const scenario = buildDynamicBillScenario(boss);
  const rows = scenario.rows;
  const targetHazards = rows.filter((r) => r.isHazard).length;

  let currentTotal = rows.reduce((sum, r) => sum + r.price, 0);
  let found = 0;
  let mistakes = 0;
  let stopped = false;

  const fmtYuan = (n) => `¥${Number(n).toLocaleString('zh-CN')}`;

  container.innerHTML = `
    <div class="mg-ledger-board">
      <div class="mg-ledger-clip" aria-hidden="true"></div>

      <div class="mg-ledger-paper">
        <div class="mg-ledger-head">
          <div class="mg-ledger-title">
            ${pxImg(BOSS_ART.g07.redPen, 'mg-mini-ico pixel-sprite')}
            <strong>90平 新房竣工结算单</strong>
          </div>
          <button id="btn-bill-facts" type="button" class="mg-facts-btn">📋 核对原始清单</button>
        </div>

        <!-- 可随时翻看收起的原始决定便利贴浮层 -->
        <div id="mg-facts-popover" class="mg-facts-popover hidden">
          <div class="mg-facts-head">
            <strong>📌 本局原始装修记录</strong>
            <button id="btn-facts-close" type="button" class="mg-facts-close">收起 ✕</button>
          </div>
          <ul class="mg-facts-list">
            ${scenario.facts.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>

        <div id="mg-ledger-rows" class="mg-ledger-rows"></div>

        <div class="mg-ledger-footer">
          <span class="mg-ledger-total-label">结算应付合计</span>
          <div class="mg-ledger-total-wrap">
            <strong id="mg-ledger-total" class="mg-ledger-total">${fmtYuan(currentTotal)}</strong>
            <span id="mg-ledger-save-float" class="mg-ledger-save-float hidden"></span>
          </div>
        </div>
      </div>
    </div>
  `;

  const rowsWrap = container.querySelector('#mg-ledger-rows');
  const totalEl = container.querySelector('#mg-ledger-total');
  const saveFloatEl = container.querySelector('#mg-ledger-save-float');
  const btnFacts = container.querySelector('#btn-bill-facts');
  const factsPop = container.querySelector('#mg-facts-popover');
  const btnFactsClose = container.querySelector('#btn-facts-close');

  btnFacts.addEventListener('click', (e) => {
    e.stopPropagation();
    SFX.click();
    factsPop.classList.toggle('hidden');
  });
  btnFactsClose.addEventListener('click', (e) => {
    e.stopPropagation();
    SFX.click();
    factsPop.classList.add('hidden');
  });

  function showSavingsFloat(amount) {
    saveFloatEl.textContent = `-${fmtYuan(amount)}`;
    saveFloatEl.classList.remove('hidden', 'pop');
    void saveFloatEl.offsetWidth;
    saveFloatEl.classList.add('pop');
    setTimeout(() => saveFloatEl.classList.add('hidden'), 850);
  }

  const rowEls = new Map();
  rows.forEach((r) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mg-ledger-row';
    btn.innerHTML = `
      <div class="ledger-row-top">
        <span class="ledger-item-name">${r.title}</span>
        <span class="ledger-item-spec">${r.spec}</span>
        <strong class="ledger-item-price">${fmtYuan(r.price)}</strong>
      </div>
      <span class="ledger-strike" aria-hidden="true"></span>
      <span class="ledger-stamp hidden" aria-hidden="true">拒付</span>
      <div class="ledger-roast hidden"></div>
    `;

    btn.addEventListener('click', () => {
      if (stopped || r.done) return;
      factsPop.classList.add('hidden');
      r.done = true;

      const roastEl = btn.querySelector('.ledger-roast');
      const stampEl = btn.querySelector('.ledger-stamp');

      if (r.isHazard) {
        found += 1;
        currentTotal = Math.max(0, currentTotal - r.price);
        totalEl.textContent = fmtYuan(currentTotal);
        totalEl.classList.remove('bump');
        void totalEl.offsetWidth;
        totalEl.classList.add('bump');
        showSavingsFloat(r.price);

        SFX.hit();
        btn.classList.remove('hinted');
        btn.classList.add('rejected');
        stampEl.classList.remove('hidden');
        roastEl.classList.remove('hidden');
        roastEl.textContent = `✓ ${r.roast}`;

        cb.onProgress(found, mistakes);
        if (found >= targetHazards) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
        }
      } else {
        mistakes += 1;
        SFX.wrong();
        btn.classList.add('wrong');
        roastEl.classList.remove('hidden');
        roastEl.textContent = '✕ 这是你本局签过字的正规项！';
        cb.onProgress(found, mistakes);
        if (mistakes >= boss.maxMistakes) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
        }
      }
    });

    rowEls.set(r.id, { row: r, btn });
    rowsWrap.appendChild(btn);
  });

  return {
    useHint: () => {
      if (stopped) return false;
      for (const { row, btn } of rowEls.values()) {
        if (row.isHazard && !row.done && !btn.classList.contains('hinted')) {
          btn.classList.add('hinted');
          return true;
        }
      }
      return false;
    },
    stop: () => {
      stopped = true;
    },
  };
}

/* ================= 8. 交房日通电通水总验收（高精度 16-bit 星露谷像素新家居底图 + 8 处动态像素故障特效） ================= */
function mountHardwareInspect(container, boss, cb) {
  const maxMistakes = boss.maxMistakes || 3;
  const mistakeStep = 1;

  // 8 大真实验房水电/安装故障点（精准锚定 stardew_house_bg.png 家具坐标）
  const DEVICE_LIBRARY = [
    {
      id: 'entry_panel',
      room: '玄关',
      name: '强/弱电箱',
      req: 'power',
      x: 21,
      y: 27,
      roast: '电箱回路虚接报警冒火花，总控箱接线工艺根本不过关！',
    },
    {
      id: 'living_spots',
      room: '客厅吊顶',
      name: '吊顶射灯',
      req: 'power',
      x: 47,
      y: 15,
      roast: '灯线接头没用接线端子拧紧，三盏射灯虚接高频频闪！',
    },
    {
      id: 'living_ac',
      room: '客厅',
      name: '挂机空调',
      req: 'power',
      x: 56,
      y: 21,
      roast: '大功率空调没走独立专线，一开就回路跳闸冒黑烟！',
    },
    {
      id: 'balcony_valve',
      room: '阳台',
      name: '洗衣机水龙头',
      req: 'water',
      x: 75,
      y: 31,
      roast: '生料带没缠够，一开总水阀角阀直接滋水变喷泉！',
    },
    {
      id: 'kitchen_sink',
      room: '厨房',
      name: '水槽冷热水龙头',
      req: 'water',
      x: 21,
      y: 66,
      roast: '蓝色冷水端持续冒滚烫热蒸汽，冷热水管彻底接反了！',
    },
    {
      id: 'bedroom_light',
      room: '卧室',
      name: '卧室主灯',
      req: 'power',
      x: 50,
      y: 54,
      roast: '卧室主灯开关接触不良滋滋频闪，半夜开灯差点晃瞎眼！',
    },
    {
      id: 'bath_exhaust',
      room: '卫生间吊顶',
      name: '吊顶排风扇',
      req: 'power',
      x: 78,
      y: 54,
      roast: '排风管脱落根本没接进公共烟道，铝扣板被吹得直抖！',
    },
    {
      id: 'bath_drain',
      room: '卫生间淋浴区',
      name: '淋浴地漏地面',
      req: 'water',
      x: 82,
      y: 81,
      roast: '地砖坡度找反了，花洒试水不进地漏反而积起一大片水洼！',
    },
  ];

  // 每局随机激活 4 处故障（电/水均衡分配，保证双总控拉杆均有明显表现）
  const targetHazards = Math.min(DEVICE_LIBRARY.length, boss.totalHazards || 4);
  const powerPool = shuffle(DEVICE_LIBRARY.filter((d) => d.req === 'power'));
  const waterPool = shuffle(DEVICE_LIBRARY.filter((d) => d.req === 'water'));
  const chosenFaultIds = new Set([
    ...powerPool.slice(0, 2).map((d) => d.id),
    ...waterPool.slice(0, 2).map((d) => d.id),
  ]);
  if (chosenFaultIds.size < targetHazards) {
    for (const d of shuffle(DEVICE_LIBRARY)) {
      if (chosenFaultIds.size >= targetHazards) break;
      chosenFaultIds.add(d.id);
    }
  }
  const devices = DEVICE_LIBRARY.map((d) => ({
    ...d,
    isFault: chosenFaultIds.has(d.id),
    fixed: false,
  }));

  let powerOn = false;
  let waterOn = false;
  let found = 0;
  let mistakes = 0;
  let stopped = false;
  let rafId = null;
  let tick = 0;

  const CW = 192;
  const CH = 144;

  container.innerHTML = `
    <div class="mg-hd-wrap">
      <div id="mg-hd-stage" class="mg-hd-stage-box">
        <img class="mg-hd-bg pixel-sprite" src="${BOSS_ART.g08.houseBg}" alt="16-bit 星露谷像素新家六宫格" draggable="false" />
        <canvas id="mg-hd-canvas" class="mg-hd-canvas" width="${CW}" height="${CH}"></canvas>
        <div id="mg-hd-hotspots" class="mg-hd-hotspots"></div>
        <div id="mg-hd-toast" class="mg-hd-toast">先合上【总电闸】与打开【总水阀】启动全屋设备！</div>

        <!-- 通关合格交付证书浮层（星露谷像素手账风） -->
        <div id="mg-hd-cert" class="mg-hd-cert hidden">
          <div class="mg-hd-cert-card">
            <div class="mg-hd-cert-ribbon">★ 90平 新房合格交付证书 ★</div>
            <div class="mg-hd-cert-body">
              <p>水电满载试运行 <strong>全部通过</strong></p>
              <p>已拦截并整改 <strong>${targetHazards} 处</strong> 隐蔽安装隐患</p>
            </div>
            <div class="mg-hd-cert-seal">合格交付</div>
          </div>
        </div>
      </div>

      <!-- 底部醒目像素总控拉杆栏 -->
      <div class="mg-hd-controls">
        <button id="btn-hd-power" type="button" class="mg-hd-lever power">
          <span class="lever-lamp"></span>
          <span class="lever-txt">⚡ 合上总电闸</span>
        </button>
        <button id="btn-hd-water" type="button" class="mg-hd-lever water">
          <span class="lever-lamp"></span>
          <span class="lever-txt">💧 打开总水阀</span>
        </button>
      </div>
    </div>
  `;

  const stageEl = container.querySelector('#mg-hd-stage');
  const canvas = container.querySelector('#mg-hd-canvas');
  const ctx = canvas.getContext('2d');
  const hotspotsWrap = container.querySelector('#mg-hd-hotspots');
  const toastEl = container.querySelector('#mg-hd-toast');
  const certEl = container.querySelector('#mg-hd-cert');
  const btnPower = container.querySelector('#btn-hd-power');
  const btnWater = container.querySelector('#btn-hd-water');

  let toastTimer = null;
  let certTimer = null;
  function showHdToast(msg, cls = '', ms = 2200) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.className = `mg-hd-toast ${cls}`;
    if (ms > 0) {
      toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
    }
  }

  const isFaultActive = (d) =>
    d.isFault && !d.fixed && ((d.req === 'power' && powerOn) || (d.req === 'water' && waterOn));

  const isDeviceRunning = (d) =>
    (d.req === 'power' && powerOn) || (d.req === 'water' && waterOn);

  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  function drawFxLayer(t) {
    ctx.clearRect(0, 0, CW, CH);

    // 未合上总电闸时，仅给屋框内部叠加轻微柔和暗调，合闸瞬间点亮全屋
    if (!powerOn) {
      ctx.fillStyle = 'rgba(26, 20, 14, 0.24)';
      ctx.fillRect(14, 12, 164, 120);
    }

    const byId = Object.fromEntries(devices.map((d) => [d.id, d]));

    // 1. 玄关强/弱电箱 (x: 21%, y: 27% -> 40, 39)
    if (powerOn) {
      if (isFaultActive(byId.entry_panel)) {
        const blink = Math.floor(t / 5) % 2 === 0;
        px(38, 37, 5, 3, blink ? '#FF2A2A' : '#7C1111');
        if (blink) {
          // 高对比红色报警光晕 + 像素电火花
          ctx.fillStyle = 'rgba(255, 42, 42, 0.28)';
          ctx.fillRect(35, 33, 11, 10);
          px(44, 34, 2, 2, '#FFE033');
          px(46, 36, 2, 1, '#FF8F00');
          px(35, 42, 2, 2, '#FFF176');
        }
      } else {
        px(39, 38, 3, 2, '#43C95A');
      }
    }

    // 2. 客厅吊顶射灯 (x: 47%, y: 15% -> 三盏灯 x=80, 96, 112, y=18)
    if (powerOn) {
      const spotFault = isFaultActive(byId.living_spots);
      const onFlash = !spotFault || (Math.sin(t * 1.05) + Math.sin(t * 2.4)) > 0.1;
      [80, 96, 112].forEach((sx) => {
        if (spotFault) {
          if (onFlash) {
            ctx.fillStyle = 'rgba(255, 248, 175, 0.50)';
            ctx.beginPath();
            ctx.moveTo(sx - 3, 18);
            ctx.lineTo(sx + 3, 18);
            ctx.lineTo(sx + 10, 38);
            ctx.lineTo(sx - 10, 38);
            ctx.closePath();
            ctx.fill();
            px(sx - 2, 17, 4, 2, '#FFFDE7');
          } else {
            // 频闪熄灭瞬间压暗灯口，形成强对比闪烁感
            px(sx - 3, 17, 6, 3, 'rgba(36, 28, 22, 0.72)');
          }
        } else {
          ctx.fillStyle = 'rgba(255, 236, 165, 0.16)';
          ctx.fillRect(sx - 5, 19, 10, 12);
        }
      });
      if (spotFault && Math.floor(t / 4) % 2 === 0) {
        px(94, 19, 2, 2, '#FFE033');
        px(97, 21, 2, 2, '#FF9800');
        px(92, 22, 2, 1, '#FFFFFF');
      }
    }

    // 3. 客厅挂机空调 (x: 56%, y: 21% -> 108, 30)
    if (powerOn) {
      if (isFaultActive(byId.living_ac)) {
        const blink = Math.floor(t / 5) % 2 === 0;
        px(114, 28, 3, 2, blink ? '#FF2A2A' : '#5E0E0E');
        // 空调出风口不断冒出高对比像素黑烟与电火花
        for (let i = 0; i < 5; i++) {
          const phase = (Math.floor(t * 0.45) + i * 4) % 16;
          const sy = 31 - phase;
          const sx = 100 + i * 4 + Math.round(Math.sin(t * 0.22 + i) * 2);
          px(sx, sy, 3 + (i % 2), 3, i % 2 === 0 ? '#2E2A27' : '#564F4A');
        }
        if (blink) {
          px(103, 32, 2, 2, '#FFEB3B');
          px(111, 31, 2, 2, '#FF9800');
        }
      } else {
        // 正常平稳送风微蓝气流
        const wy = 34 + (Math.floor(t * 0.22) % 4);
        px(103, wy, 4, 1, 'rgba(135, 212, 250, 0.72)');
        px(110, wy + 2, 4, 1, 'rgba(135, 212, 250, 0.72)');
      }
    }

    // 4. 阳台洗衣机水龙头 (x: 75%, y: 31% -> 144, 45)
    if (waterOn) {
      if (isFaultActive(byId.balcony_valve)) {
        // 蓝色像素喷泉水花从水龙头接口向外猛滋 + 阳台地面蓝色积水
        for (let i = 0; i < 7; i++) {
          const p = ((t * 0.36 + i * 1.9) % 12) / 12;
          const wx = 146 - p * 14;
          const wy = 43 - Math.sin(p * Math.PI) * 9 + p * 18;
          px(wx, wy, 2, 2, i % 2 === 0 ? '#29B6F6' : '#E1F5FE');
        }
        const wave = Math.floor(t / 8) % 2;
        px(133, 59, 25, 6, 'rgba(41, 182, 246, 0.72)');
        px(136 + wave * 2, 61, 14, 2, 'rgba(225, 245, 254, 0.88)');
      } else {
        // 正常洗衣机滚筒轻微旋转高光
        const spin = Math.floor(t / 8) % 2;
        px(157 + spin, 50, 3, 2, 'rgba(225, 245, 254, 0.85)');
      }
    }

    // 5. 厨房水槽水龙头 (x: 21%, y: 66% -> 40, 95)
    if (waterOn) {
      const hotFault = isFaultActive(byId.kitchen_sink);
      // 水龙头出水细柱
      px(43, 94, 2, 5, hotFault ? '#FF7043' : '#4FC3F7');
      if (hotFault) {
        // 拧向冷水端却狂冒大片白色像素热蒸汽
        for (let i = 0; i < 6; i++) {
          const phase = (Math.floor(t * 0.42) + i * 3) % 16;
          const sy = 94 - phase;
          const sx = 37 + ((i * 3) % 12) + Math.round(Math.sin(t * 0.2 + i) * 2);
          px(sx, sy, 3, 3, 'rgba(255, 255, 255, 0.92)');
          px(sx + 1, sy - 1, 2, 2, 'rgba(255, 235, 224, 0.72)');
        }
      }
    }

    // 6. 卧室主灯 (x: 50%, y: 54% -> 96, 78)
    if (powerOn) {
      const bedFault = isFaultActive(byId.bedroom_light);
      if (bedFault) {
        const flash = (Math.sin(t * 1.15) + Math.cos(t * 2.5)) > 0.15;
        if (flash) {
          ctx.fillStyle = 'rgba(255, 248, 175, 0.45)';
          ctx.fillRect(83, 76, 26, 18);
          px(92, 75, 8, 4, '#FFFDE7');
          px(90, 79, 2, 2, '#FFE033');
          px(101, 80, 2, 2, '#FF9800');
        } else {
          px(91, 75, 10, 5, 'rgba(34, 24, 18, 0.75)');
          ctx.fillStyle = 'rgba(22, 16, 12, 0.24)';
          ctx.fillRect(75, 75, 42, 46);
        }
      } else {
        ctx.fillStyle = 'rgba(255, 238, 170, 0.16)';
        ctx.fillRect(84, 78, 24, 14);
      }
    }

    // 7. 卫生间吊顶排风扇 (x: 78%, y: 54% -> 150, 78)
    if (powerOn) {
      if (isFaultActive(byId.bath_exhaust)) {
        const shakeY = Math.round(Math.sin(t * 0.65) * 2.4);
        const shakeX = Math.round(Math.cos(t * 0.5) * 1.2);
        // 排风扇与吊顶扣板上下剧烈抖动块 + 缝隙鼓出白风流
        px(141 + shakeX, 74 + shakeY, 16, 6, '#DCE6E4');
        px(143 + shakeX, 75 + shakeY, 12, 4, '#546E7A');
        px(145 + shakeX, 76 + shakeY, 8, 2, '#CFD8DC');
        const p = Math.floor(t * 0.45) % 8;
        px(138 - p * 0.5, 80 + p, 4, 2, 'rgba(255, 255, 255, 0.9)');
        px(155 + p * 0.5, 80 + ((p + 4) % 8), 4, 2, 'rgba(255, 255, 255, 0.9)');
      }
    }

    // 8. 卫生间淋浴区地面 (x: 82%, y: 81% -> 157, 117)
    if (waterOn) {
      // 花洒向下喷水
      for (let i = 0; i < 5; i++) {
        const dy = 88 + ((Math.floor(t * 0.75) + i * 6) % 28);
        px(161 + (i % 3) * 2, dy, 1, 3, '#64B5F6');
      }
      if (isFaultActive(byId.bath_drain)) {
        // 反坡积水：一大片动态蓝色像素水洼漫向左侧地面
        const wave = Math.floor(t / 9) % 2;
        px(134, 114, 34, 11, 'rgba(41, 172, 242, 0.72)');
        px(138 + wave * 2, 116, 12, 2, 'rgba(225, 246, 255, 0.9)');
        px(151 - wave * 2, 120, 13, 2, 'rgba(225, 246, 255, 0.9)');
      } else {
        // 正常顺坡汇入地漏的小水花
        px(159, 119, 7, 3, 'rgba(100, 195, 245, 0.52)');
      }
    }
  }

  function loop() {
    if (stopped) return;
    tick += 1;
    drawFxLayer(tick);
    rafId = requestAnimationFrame(loop);
  }

  // 构建 8 处家具设备交互热区
  const deviceBtnMap = new Map();
  devices.forEach((dev) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mg-hd-hotspot';
    btn.style.left = `${dev.x}%`;
    btn.style.top = `${dev.y}%`;
    btn.setAttribute('aria-label', `${dev.room}${dev.name}`);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (stopped || dev.fixed) return;

      if (!isDeviceRunning(dev)) {
        const needText = dev.req === 'power' ? '请先点击下方【⚡ 合上总电闸】启动设备！' : '请先点击下方【💧 打开总水阀】通水试压！';
        SFX.click();
        showHdToast(needText, 'warn', 2000);
        return;
      }

      if (isFaultActive(dev)) {
        dev.fixed = true;
        found += 1;
        SFX.hit();
        playTone(180, 0.08, 'triangle', 0.12);
        btn.classList.remove('hinted');
        btn.classList.add('stamped');
        btn.innerHTML = `<span class="mg-hd-stamp">整改</span>`;
        showHdToast(`✓ ${dev.roast}`, 'ok', 2400);
        cb.onProgress(found, mistakes);

        if (found >= targetHazards) {
          stopped = true;
          drawFxLayer(tick);
          certEl.classList.remove('hidden');
          SFX.hit();
          certTimer = setTimeout(() => {
            cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
          }, 1550);
        }
      } else {
        mistakes += mistakeStep;
        SFX.wrong();
        stageEl.classList.add('wrong');
        setTimeout(() => stageEl.classList.remove('wrong'), 300);
        showHdToast(
          mistakeStep > 1
            ? '坏工长反噬！误点正常设备双倍扣容错！'
            : '这台设备运转正常，盯着冒烟漏水的地方点！',
          'bad',
          1900
        );
        cb.onProgress(found, mistakes);
        if (mistakes >= maxMistakes) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: targetHazards, mistakes, timedOut: false });
        }
      }
    });

    hotspotsWrap.appendChild(btn);
    deviceBtnMap.set(dev.id, { dev, btn });
  });

  btnPower.addEventListener('click', () => {
    if (stopped || powerOn) return;
    powerOn = true;
    playTone(260, 0.06, 'square', 0.08);
    setTimeout(() => playTone(520, 0.07, 'sine', 0.07), 55);
    btnPower.classList.add('on');
    btnPower.querySelector('.lever-txt').textContent = '⚡ 总电闸：已合闸';
    if (waterOn) {
      showHdToast('全屋水电已满载运转！快揪出 4 处异常隐患！', 'ok', 2200);
    } else {
      showHdToast('已通电！再点【💧 打开总水阀】开始全面试水！', 'warn', 2200);
    }
  });

  btnWater.addEventListener('click', () => {
    if (stopped || waterOn) return;
    waterOn = true;
    playTone(340, 0.09, 'sine', 0.07);
    setTimeout(() => playTone(460, 0.08, 'triangle', 0.06), 65);
    btnWater.classList.add('on');
    btnWater.querySelector('.lever-txt').textContent = '💧 总水阀：已开启';
    if (powerOn) {
      showHdToast('全屋水电已满载运转！快揪出 4 处异常隐患！', 'ok', 2200);
    } else {
      showHdToast('已通水！再点【⚡ 合上总电闸】启动全屋电器！', 'warn', 2200);
    }
  });

  drawFxLayer(0);
  rafId = requestAnimationFrame(loop);

  return {
    useHint: () => {
      if (stopped) return false;
      if (!powerOn || !waterOn) {
        showHdToast('先点击下方【合上总电闸】和【打开总水阀】，隐患就会现形！', 'warn', 2200);
        return false;
      }
      const unfound = devices.filter((d) => isFaultActive(d));
      if (!unfound.length) return false;
      const target = unfound[Math.floor(Math.random() * unfound.length)];
      const entry = deviceBtnMap.get(target.id);
      if (entry) {
        entry.btn.classList.remove('hinted');
        void entry.btn.offsetWidth;
        entry.btn.classList.add('hinted');
        setTimeout(() => entry.btn.classList.remove('hinted'), 1600);
      }
      showHdToast(`💡 提示：快看【${target.room}】的${target.name}！`, 'warn', 2200);
      return true;
    },
    stop: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      clearTimeout(toastTimer);
      clearTimeout(certTimer);
    },
  };
}

/* ================= 通用两步实测+标记列表引擎（供空开/靠尺/五金复用，全面像素化） ================= */
function mountInspectAndFlagList(container, boss, cb, items, labels) {
  const list = document.createElement('div');
  list.className = 'mg-inspect-list';
  container.appendChild(list);

  let found = 0;
  let mistakes = 0;
  let stopped = false;
  const rowMap = new Map();

  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'mg-inspect-row';
    const rowIcoSrc = labels.getRowIcon ? labels.getRowIcon(item) : BOSS_ART.g07.magnifier;
    const rowIcoCls = labels.rowIconClass || 'mg-row-ico pixel-sprite';

    row.innerHTML = `
      <img class="${rowIcoCls}" src="${rowIcoSrc}" alt="" />
      <div class="mg-inspect-info">
        <strong>${item.name}</strong>
        <small class="mg-inspect-res">待检测…</small>
      </div>
      <div class="mg-inspect-btns">
        <button type="button" class="btn-mini-inspect">
          ${labels.inspectIcon ? pxImg(labels.inspectIcon, 'mg-mini-ico pixel-sprite') : ''}
          <span>${labels.inspectBtn}</span>
        </button>
        <button type="button" class="btn-mini-flag">
          ${labels.flagIcon ? pxImg(labels.flagIcon, 'mg-mini-ico pixel-sprite') : ''}
          <span>${labels.flagBtn}</span>
        </button>
      </div>
    `;
    const rowImg = row.querySelector('img');
    const resEl = row.querySelector('.mg-inspect-res');
    const btnInspect = row.querySelector('.btn-mini-inspect');
    const btnFlag = row.querySelector('.btn-mini-flag');

    btnInspect.addEventListener('click', () => {
      if (stopped || item.flagged) return;
      labels.onInspectSfx();
      item.inspected = true;
      if (labels.getRowIcon && rowImg) rowImg.src = labels.getRowIcon(item);
      const seal = item.isHazard ? BOSS_ART.common.flag : BOSS_ART.common.check;
      resEl.innerHTML = `${pxImg(seal, 'mg-mini-ico pixel-sprite')} ${item.isHazard ? item.badMsg : item.okMsg}`;
      resEl.className = `mg-inspect-res ${item.isHazard ? 'bad' : 'ok'}`;
    });

    btnFlag.addEventListener('click', () => {
      if (stopped || item.flagged) return;
      item.flagged = true;
      btnInspect.disabled = true;
      btnFlag.disabled = true;
      if (item.isHazard) {
        found += 1;
        SFX.hit();
        row.classList.remove('hinted');
        row.classList.add('hit');
        resEl.innerHTML = `${pxImg(BOSS_ART.common.check, 'mg-mini-ico pixel-sprite')} 已拦截：${item.badMsg}`;
        cb.onProgress(found, mistakes);
        if (found >= boss.totalHazards) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: boss.totalHazards, mistakes, timedOut: false });
        }
      } else {
        mistakes += 1;
        SFX.wrong();
        row.classList.add('wrong');
        resEl.innerHTML = `${pxImg(BOSS_ART.common.cross, 'mg-mini-ico pixel-sprite')} 误判：其实施工合格`;
        cb.onProgress(found, mistakes);
        if (mistakes >= boss.maxMistakes) {
          stopped = true;
          cb.onComplete({ foundCount: found, totalHazards: boss.totalHazards, mistakes, timedOut: false });
        }
      }
    });

    rowMap.set(item.id, { item, row });
    list.appendChild(row);
  });

  return {
    useHint: () => {
      if (stopped) return false;
      for (const { item, row } of rowMap.values()) {
        if (item.isHazard && !item.flagged && !row.classList.contains('hinted')) {
          row.classList.add('hinted');
          return true;
        }
      }
      return false;
    },
    stop: () => {
      stopped = true;
    },
  };
}
