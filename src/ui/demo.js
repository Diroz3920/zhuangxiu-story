import { GameEngine } from '../core/GameEngine.js';
import { audioManager } from '../core/AudioManager.js';
import { mountBossMinigame } from './BossMinigames.js';

let engine = null;
let selectedPlayerGender = 'male';
let detectedProvince = 'IP定位中';
let seenUnlockedUpgradeIds = new Set();
let hasUnseenUpgrade = false;

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function fmtMoney(n) {
  return '¥' + Number(n || 0).toLocaleString('zh-CN');
}

function switchScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $(`screen-${name}`).classList.add('active');
}

async function initApp() {
  try {
    const [eventsRes, upgradesRes] = await Promise.all([
      fetch('./config/events_lv1.json'),
      fetch('./config/upgrades.json'),
    ]);
    const eventsData = await eventsRes.json();
    const upgradesData = await upgradesRes.json();

    engine = new GameEngine({ events: eventsData, upgrades: upgradesData });
    updateHomeCodexCount();
    bindEvents();
    detectProvinceByIP();
  } catch (err) {
    alert('配置加载失败，请通过本地 HTTP 服务或微信开发者工具打开（不要直接双击 file://）：' + err.message);
  }
}

/**
 * 通过当前网络/手机 IP 自动识别所在省份（正式上线微信小游戏时可替换为 wx.cloud / 后端接口解析客户端 IP）
 */
async function detectProvinceByIP() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    if (!res.ok) throw new Error('ip lookup failed');
    const data = await res.json();
    const rawRegion = data.region || data.city || '';
    detectedProvince = normalizeChinaProvince(rawRegion) || '未知地区';
  } catch (_err) {
    detectedProvince = '未知地区';
  } finally {
    clearTimeout(timer);
  }
}

function normalizeChinaProvince(raw) {
  if (!raw) return '';
  const map = {
    Beijing: '北京', Shanghai: '上海', Tianjin: '天津', Chongqing: '重庆',
    Guangdong: '广东', Zhejiang: '浙江', Jiangsu: '江苏', Sichuan: '四川',
    Hubei: '湖北', Hunan: '湖南', Shandong: '山东', Henan: '河南',
    Hebei: '河北', Fujian: '福建', Anhui: '安徽', Shaanxi: '陕西',
    Shanxi: '山西', Liaoning: '辽宁', Jilin: '吉林', Heilongjiang: '黑龙江',
    Jiangxi: '江西', Guangxi: '广西', Yunnan: '云南', Guizhou: '贵州',
    Hainan: '海南', Gansu: '甘肃', Qinghai: '青海', Ningxia: '宁夏',
    Xinjiang: '新疆', Tibet: '西藏', 'Inner Mongolia': '内蒙古',
    'Hong Kong': '香港', Macao: '澳门', Taiwan: '台湾',
  };
  if (map[raw]) return map[raw];
  return raw.replace(/省$|市$|自治区$|壮族自治区$|回族自治区$|维吾尔自治区$/, '');
}

function updateHomeCodexCount() {
  if (!engine) return;
  $('home-codex-count').textContent = engine.getCodexSummary().unlockedCount;
}

function syncBgmToggleButtons(muted) {
  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => {
    btn.textContent = muted ? '🔇' : '🎵';
    btn.classList.toggle('is-muted', Boolean(muted));
    btn.setAttribute('aria-pressed', String(Boolean(muted)));
    btn.setAttribute('title', muted ? '背景音乐已静音（点击开启）' : '背景音乐播放中（点击静音）');
  });
}

function bindEvents() {
  // 顶部及全页面 🎵 / 🔇 背景音乐开关同步与点击绑定
  audioManager.onChange(({ muted }) => syncBgmToggleButtons(muted));
  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextMuted = audioManager.toggleMute();
      showToast(nextMuted ? '🔇 背景音乐已静音' : '🎵 背景音乐已开启');
    });
  });

  // 性别选择（对象性别自动匹配异性）
  document.querySelectorAll('.seg-group').forEach((group) => {
    const field = group.dataset.field;
    group.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (field === 'playerGender') selectedPlayerGender = btn.dataset.val;
      });
    });
  });

  // 开工按钮：先展示独立的开局全屏浮层（点击任意处/按钮后直接从 DOM 移除，绝不叠在状态栏上）
  $('btn-start-game').addEventListener('click', () => {
    audioManager.setMood('normal');
    audioManager.unlockAndPlay();
    const partnerGender = selectedPlayerGender === 'male' ? 'female' : 'male';
    engine.startNewGame({
      playerGender: selectedPlayerGender,
      partnerGender,
      province: detectedProvince,
    });
    seenUnlockedUpgradeIds = new Set();
    hasUnseenUpgrade = false;
    resetLiveFeed();
    switchScreen('play');
    renderPlayState();
    showKickoffOverlay(() => {
      checkNewUpgradeUnlock(true);
    });
  });

  // 人情走动（按阶段动态匹配行动与收益，不扣预算）
  $('btn-comfort').addEventListener('click', () => {
    const res = engine.comfortSite();
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    renderPlayState();
    triggerHudFeedback(res.effects || {});
    updateLiveFeedSimple({
      label: '🤝 人情走动',
      outcome: `${res.narrative}（不扣预算）`,
      deltas: res.effects || {},
    });
  });

  // 侧边探头灵光气泡：点击直达灵机一动，点×立即彻底退场
  const openUpgradesFromPeek = () => {
    hidePeekIdea(true);
    markUpgradesSeen();
    renderUpgradesModal();
    $('modal-upgrades').classList.remove('hidden');
  };
  $('peek-bubble').addEventListener('click', openUpgradesFromPeek);
  $('peek-avatar').addEventListener('click', openUpgradesFromPeek);
  $('btn-peek-close').addEventListener('click', (e) => {
    e.stopPropagation();
    hidePeekIdea(false);
  });

  // 现场动态栏：展开/收起避坑清单
  $('btn-feed-toggle').addEventListener('click', () => {
    const list = $('feed-checklist');
    const isHidden = list.classList.toggle('hidden');
    $('btn-feed-toggle').textContent = isHidden ? '避坑清单 ▾' : '收起清单 ▴';
  });

  // 升级增项抽屉（点击查看后消除“突然想到”提醒角标与脉冲）
  $('btn-upgrades').addEventListener('click', () => {
    markUpgradesSeen();
    renderUpgradesModal();
    $('modal-upgrades').classList.remove('hidden');
  });

  // 避坑图鉴
  const openCodex = () => {
    renderCodexModal();
    $('modal-codex').classList.remove('hidden');
  };
  $('btn-codex').addEventListener('click', openCodex);
  $('btn-open-codex-home').addEventListener('click', openCodex);
  $('btn-ending-codex').addEventListener('click', openCodex);

  // 关闭弹窗按钮
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $(btn.dataset.close).classList.add('hidden');
    });
  });

  // Boss 突击验收提示按钮 & 结算按钮
  $('btn-boss-hint').addEventListener('click', useBossHint);
  $('btn-boss-finish').addEventListener('click', finishBossModal);

  // 接受老夫妻赞助 或 六维度专属玩梗复活（看广告期间自动暂停 BGM，广告结束后自动恢复）
  let isWatchingReviveAd = false;
  $('btn-accept-revive').addEventListener('click', () => {
    if (isWatchingReviveAd) return;
    const cur = engine.getPublicState();
    const isSponsor = cur?.status === 'pending_sponsor';
    const acceptBtn = $('btn-accept-revive');
    const rejectBtn = $('btn-reject-revive');

    isWatchingReviveAd = true;
    acceptBtn.disabled = true;
    rejectBtn.disabled = true;
    acceptBtn.textContent = '📺 广告播放中，背景音乐已暂停...';
    audioManager.pauseForAd();

    setTimeout(() => {
      isWatchingReviveAd = false;
      acceptBtn.disabled = false;
      rejectBtn.disabled = false;

      if (isSponsor) {
        const res = engine.resolveSponsorOffer(true);
        $('modal-revive').classList.add('hidden');
        audioManager.resumeAfterAd();
        if (res.ok) {
          showToast(`💰 已接受老夫妻赞助！最新预算上限提升至 ${fmtMoney(res.newBudgetCap)}`);
          resumeAfterSponsorOrRevive(res.state);
        }
        return;
      }

      const res = engine.triggerRevive();
      $('modal-revive').classList.add('hidden');
      audioManager.resumeAfterAd();
      if (res.ok) {
        showToast(`✨ 复活成功！已盖章【${res.stamp}】`);
        resumeAfterSponsorOrRevive(engine.getPublicState());
      }
    }, 900);
  });

  // 暂不需要老夫妻赞助（继续硬扛装修贷） 或 拒绝复活直接进入翻车战报
  $('btn-reject-revive').addEventListener('click', () => {
    const cur = engine.getPublicState();
    if (cur?.status === 'pending_sponsor') {
      const res = engine.resolveSponsorOffer(false);
      $('modal-revive').classList.add('hidden');
      if (res.ok) {
        showToast(`🏦 保持装修贷上限 ${fmtMoney(res.newBudgetCap)}，继续硬扛！`);
        resumeAfterSponsorOrRevive(res.state);
      }
      return;
    }

    $('modal-revive').classList.add('hidden');
    const ending = engine.forfeitToFailure();
    renderEnding(ending);
    switchScreen('ending');
  });

  // 再来一局
  $('btn-play-again').addEventListener('click', () => {
    audioManager.setMood('normal');
    updateHomeCodexCount();
    switchScreen('start');
  });
}

function renderPlayState() {
  renderHudOnly();
  renderCardOnly();
}

let isTransitioningCard = false;

function handleChooseOption(idx) {
  if (isTransitioningCard) return;
  isTransitioningCard = true;

  const res = engine.chooseOption(idx);
  const fb = res.feedback;
  const eff = res.effectsApplied || {};

  // 1. 静默更新图鉴角标；仅里程碑成就弹出显著提示
  const unlockedCount = engine.getCodexSummary().unlockedCount;
  $('dock-codex-count').textContent = unlockedCount;
  $('home-codex-count').textContent = unlockedCount;
  if (res.unlockedMilestone) {
    showToast(`🏅 达成成就：${res.unlockedMilestone.title}`);
  }

  // 2. 即时刷新顶部数值 + 飘字与震动/高亮反馈
  renderHudOnly();
  triggerHudFeedback(eff);

  // 3. 即时刷新独立“现场动态/科普栏”（不弹窗、不遮挡）
  updateLiveFeedFromDecision(fb, eff);

  // 3.5 检查是否进入新阶段并解锁了新的“突然想到”增项
  checkNewUpgradeUnlock(false);

  // 4. 平滑衔接下一事件、BOSS_STAGE 突击验收、专属玩梗复活或终局结算
  const st = res.state;
  const cardEl = $('event-card');
  if (st.status === 'BOSS_STAGE' && st.activeBoss) {
    setTimeout(() => {
      isTransitioningCard = false;
      openBossModal(st.activeBoss);
    }, 320);
    return;
  }
  if (st.status === 'pending_sponsor') {
    setTimeout(() => {
      isTransitioningCard = false;
      openSponsorModal(st);
    }, 280);
    return;
  }
  if (st.status === 'pending_revive') {
    setTimeout(() => {
      isTransitioningCard = false;
      openReviveModal(st);
    }, 380);
    return;
  }
  if (st.status === 'finished' || st.status === 'failed') {
    setTimeout(() => {
      isTransitioningCard = false;
      renderEnding(st.ending);
      switchScreen('ending');
    }, 380);
    return;
  }

  cardEl.classList.add('switching');
  setTimeout(() => {
    renderCardOnly();
    cardEl.classList.remove('switching');
    isTransitioningCard = false;
  }, 150);
}

function renderHudOnly() {
  const st = engine.getPublicState();
  if (!st) return;

  $('hud-stage').textContent = `阶段 ${st.currentStage}/11 · ${st.currentStageName}`;

  const daysEl = $('hud-days');
  const daysTextEl = $('hud-days-text');
  const m = st.metrics;
  const elapsed = m.elapsedDays;
  if (elapsed > m.normalDaysMax) {
    const overdue = elapsed - m.normalDaysMax;
    const graceLeft = Math.max(0, m.maxAllowedDays - elapsed);
    daysTextEl.textContent = `超期${overdue}天(宽限剩${graceLeft}天)`;
    daysEl.className = `days-pill ${graceLeft <= 6 ? 'danger' : 'warn'}`;
  } else {
    daysTextEl.textContent = `${elapsed} / ${m.normalDaysMin}~${m.normalDaysMax}天`;
    daysEl.className = `days-pill ${elapsed >= m.normalDaysMin ? 'warn' : 'ok'}`;
  }

  $('hud-spent').textContent = fmtMoney(st.spent);
  $('hud-cap').textContent = fmtMoney(st.budgetCap);
  $('hud-bankrupt-line').textContent = `(红线 ${fmtMoney(st.bankruptcyLine)})`;

  const pct = Math.min(100, (st.spent / st.bankruptcyLine) * 100);
  const fill = $('hud-budget-fill');
  fill.style.width = `${pct.toFixed(1)}%`;
  fill.classList.remove('warn', 'danger');
  if (st.spent > st.budgetCap) fill.classList.add('danger');
  else if (st.spent / st.budgetCap >= 0.85) fill.classList.add('warn');

  // 隐藏精确数字，改用 16-bit 像素色条 + 趣味状态词
  const bars = st.statusBars;
  const barMap = [
    ['hair', 'bar-hair', 'word-hair'],
    ['quality', 'bar-quality', 'word-quality'],
    ['foremanPatience', 'bar-patience', 'word-patience'],
    ['partnerHarmony', 'bar-harmony', 'word-harmony'],
  ];
  barMap.forEach(([key, barId, wordId]) => {
    const info = bars[key];
    if (!info) return;
    const barEl = $(barId);
    const wordEl = $(wordId);
    barEl.style.width = `${Math.max(6, info.percent)}%`;
    barEl.className = `px-fill ${info.level}`;
    wordEl.textContent = info.label;
    wordEl.className = `status-word ${info.level}`;
  });

  // 实时同步顶部主角像素立绘与发量状态小头像（绑定性别 + 4 档发量）
  syncHeroPortraits(st.playerGender, bars.hair?.level || 'good');

  $('dock-comfort-left').textContent = st.comfortRemaining;
  $('btn-comfort').disabled = st.comfortRemaining <= 0;
  const availUpgrades = engine.getAvailableUpgrades().filter((u) => !u.purchased && !u.expired);
  $('dock-upg-count').textContent = availUpgrades.length;
  if (availUpgrades.length === 0) {
    $('upg-new-badge').classList.add('hidden');
    $('btn-upgrades').classList.remove('jiggle', 'has-new');
    hidePeekIdea(true);
  }
  $('dock-codex-count').textContent = engine.getCodexSummary().unlockedCount;
}

function renderCardOnly() {
  const st = engine.getPublicState();
  const card = st?.currentCard;
  if (!card) return;
  const cardEl = $('event-card');
  cardEl.classList.toggle('anchor', Boolean(card.isAnchor) && !card.isCrisis && !card.isRework);
  cardEl.classList.toggle('crisis', Boolean(card.isCrisis));
  cardEl.classList.toggle('rework', Boolean(card.isRework));

  const tagTextEl = $('card-tag-text');
  if (card.isRework) {
    tagTextEl.textContent = card.riskSeverity > 1 ? '多重埋雷 · 特大返工' : '连锁返工 · 隐患引爆';
  } else if (card.isCrisis) {
    tagTextEl.textContent = '突发危机事件';
  } else {
    tagTextEl.textContent = card.isAnchor ? '阶段大账卡' : '施工事件卡';
  }

  const chainEl = $('card-risk-chain');
  if (card.isRework && card.riskChainSummary) {
    chainEl.textContent = `🔗 隐患溯源：${card.riskChainSummary}`;
    chainEl.classList.remove('hidden');
  } else {
    chainEl.classList.add('hidden');
  }
  $('card-speaker').textContent = card.speaker ? `对话方：${card.speaker}` : '';
  $('card-title').textContent = card.title;
  $('card-desc').textContent = card.description;

  const optWrap = $('card-options');
  optWrap.innerHTML = '';
  card.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = `opt-btn ${opt.isUpgradeUnlock ? 'upgrade-unlock' : ''}`;
    if (opt.isUpgradeUnlock) {
      btn.innerHTML = `<span class="unlock-tag">✨ 提前准备触发</span>${opt.text}`;
    } else {
      btn.textContent = opt.text;
    }
    btn.addEventListener('click', () => handleChooseOption(opt.index));
    optWrap.appendChild(btn);
  });
}

function spawnFloatBadge(container, text, cls) {
  if (!container) return;
  const badge = document.createElement('span');
  badge.className = `float-badge ${cls}`;
  badge.textContent = text;
  container.appendChild(badge);
  setTimeout(() => badge.remove(), 980);
}

function animateBox(el, cls) {
  if (!el) return;
  el.classList.remove('pulse-good', 'shake-bad');
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 500);
}

function trendText(label, val) {
  const abs = Math.abs(val);
  const arrows = abs >= 10 ? (val > 0 ? '↑↑' : '↓↓') : val > 0 ? '↑' : '↓';
  return `${label}${arrows}`;
}

function triggerHudFeedback(eff = {}) {
  if (eff.cost) {
    const isSpend = eff.cost > 0;
    spawnFloatBadge(
      $('hud-budget-box'),
      isSpend ? `-${fmtMoney(eff.cost)}` : `+${fmtMoney(Math.abs(eff.cost))}`,
      isSpend ? 'cost' : 'pos'
    );
    animateBox($('hud-budget-box'), isSpend ? 'shake-bad' : 'pulse-good');
  }
  if (eff.delayDays) {
    const isExtra = eff.delayDays > 0;
    const totalStep = typeof eff.daysConsumed === 'number' ? eff.daysConsumed : eff.delayDays;
    spawnFloatBadge(
      $('hud-delay-wrap'),
      isExtra ? `+${totalStep}天 (含多耗${eff.delayDays}天)` : `省工期${Math.abs(eff.delayDays)}天`,
      isExtra ? 'neg' : 'pos'
    );
    animateBox($('hud-days'), isExtra ? 'shake-bad' : 'pulse-good');
  } else if (eff.daysConsumed) {
    spawnFloatBadge($('hud-delay-wrap'), `+${eff.daysConsumed}天`, 'cost');
  }
  const hairVal = typeof eff.hair === 'number' ? eff.hair : eff.sanity;
  const metricBoxes = [
    [hairVal, 'box-hair', '发量'],
    [eff.quality, 'box-quality', '质量'],
    [eff.foremanPatience, 'box-patience', '耐心'],
    [eff.partnerHarmony, 'box-harmony', '默契'],
  ];
  metricBoxes.forEach(([v, boxId, label]) => {
    if (!v) return;
    const box = $(boxId);
    spawnFloatBadge(box, trendText(label, v), v > 0 ? 'pos' : 'neg');
    animateBox(box, v > 0 ? 'pulse-good' : 'shake-bad');
  });
}

function resetLiveFeed() {
  $('feed-label').textContent = '📢 现场动态';
  $('feed-deltas').innerHTML = '';
  $('feed-outcome').textContent = '已进场就位，每次拍板后的现场结果、工地插话与避坑要点将在这里实时播报。';
  $('feed-npc').classList.add('hidden');
  $('feed-tip').classList.add('hidden');
  $('feed-checklist').classList.add('hidden');
  $('btn-feed-toggle').classList.add('hidden');
  hidePeekIdea(true);
}

let peekAutoHideTimer = null;
let peekDisplayNoneTimer = null;

/**
 * 根据玩家性别（male / female）与当前【我的发量】档位映射透明底像素立绘路径：
 * good -> hair4（浓密茂盛）, warn -> hair3（略显稀疏）, orange -> hair2（岌岌可危）, danger -> hair1（绝顶聪明）
 */
function getHeroSpritePath(gender, hairLevel) {
  const g = gender === 'female' ? 'female' : 'male';
  const tierMap = {
    good: 'hair4',
    warn: 'hair3',
    orange: 'hair2',
    danger: 'hair1',
  };
  const tier = tierMap[hairLevel] || 'hair4';
  return `./assets/characters/hero_${g}_${tier}.png`;
}

function updateHairCombIcon(hairLevel) {
  const teethGroup = $('comb-teeth');
  if (!teethGroup) return;
  const presets = {
    good: [
      { x: 2, h: 6 }, { x: 4, h: 6 }, { x: 6, h: 6 },
      { x: 8, h: 6 }, { x: 10, h: 6 }, { x: 12, h: 6 },
    ],
    warn: [
      { x: 2, h: 6 }, { x: 4, h: 6 }, { x: 6, h: 5 },
      { x: 10, h: 6 }, { x: 12, h: 6 },
    ],
    orange: [
      { x: 2, h: 6 }, { x: 6, h: 5 }, { x: 12, h: 6 },
    ],
    danger: [
      { x: 2, h: 4 }, { x: 12, h: 4 },
    ],
  };
  const teeth = presets[hairLevel] || presets.good;
  teethGroup.innerHTML = teeth
    .map((t) => `<rect x="${t.x}" y="7" width="1" height="${t.h}" fill="#8A5026"/>`)
    .join('');
}

function syncHeroPortraits(gender, hairLevel) {
  const src = getHeroSpritePath(gender, hairLevel);
  const stageImg = $('hud-stage-avatar');
  const peekImg = $('peek-avatar-img');
  if (stageImg && stageImg.getAttribute('src') !== src) stageImg.setAttribute('src', src);
  if (peekImg && peekImg.getAttribute('src') !== src) peekImg.setAttribute('src', src);
  updateHairCombIcon(hairLevel);
}

/**
 * 独立的开局全屏浮层：点击任意处或【拿上钥匙，去验房！】按钮后彻底从 DOM remove，绝不遮挡顶部状态栏
 */
function showKickoffOverlay(onDismiss) {
  const existing = document.getElementById('kickoff-overlay');
  if (existing) existing.remove();

  const st = engine?.getPublicState();
  const heroSrc = getHeroSpritePath(st?.playerGender || selectedPlayerGender, st?.statusBars?.hair?.level || 'good');

  const overlay = document.createElement('div');
  overlay.id = 'kickoff-overlay';
  overlay.className = 'kickoff-overlay';
  overlay.innerHTML = `
    <div class="memo-card kickoff-card">
      <img class="kickoff-avatar-img pixel-sprite" src="${heroSrc}" alt="主角像素立绘" />
      <h3 class="kickoff-title">准备收房！</h3>
      <p class="kickoff-desc">
        场上几位角色各有心思，靠谱队友与暗坑藏在其中。<br/>
        多留意对话和现场反馈，别被表面话术带跑！
      </p>
      <button type="button" id="btn-kickoff-confirm" class="btn-pixel-primary btn-lg">🔑 拿上钥匙，去验房！</button>
      <span class="kickoff-hint">（点击任意处继续）</span>
    </div>
  `;

  const closeOverlay = () => {
    overlay.remove();
    if (typeof onDismiss === 'function') onDismiss();
  };

  overlay.addEventListener('click', closeOverlay);
  overlay.querySelector('.kickoff-card').addEventListener('click', (e) => {
    e.stopPropagation();
  });
  overlay.querySelector('#btn-kickoff-confirm').addEventListener('click', closeOverlay);

  document.body.appendChild(overlay);
}

function showPeekIdea(text) {
  const st = engine?.getPublicState();
  if (!st) return;

  clearTimeout(peekAutoHideTimer);
  clearTimeout(peekDisplayNoneTimer);

  const wrap = $('peek-idea-wrap');
  const hairLevel = st.statusBars?.hair?.level || 'good';
  syncHeroPortraits(st.playerGender, hairLevel);
  $('peek-bubble-text').innerHTML = `💡 突然想到：${text} <span class="peek-add-link">[安排上]</span>`;

  wrap.classList.remove('hidden');
  requestAnimationFrame(() => {
    wrap.classList.add('show');
  });

  // 展示 3.6 秒后自动向右滑出并彻底隐藏（display: none），绝不常驻、不遮挡主选项
  peekAutoHideTimer = setTimeout(() => {
    hidePeekIdea(false);
  }, 3600);
}

function hidePeekIdea(immediate = false) {
  clearTimeout(peekAutoHideTimer);
  clearTimeout(peekDisplayNoneTimer);
  const wrap = $('peek-idea-wrap');
  if (!wrap) return;
  wrap.classList.remove('show');
  if (immediate) {
    wrap.classList.add('hidden');
  } else {
    peekDisplayNoneTimer = setTimeout(() => {
      wrap.classList.add('hidden');
    }, 340);
  }
}

function checkNewUpgradeUnlock(isInitial) {
  if (!engine) return;
  const avail = engine.getAvailableUpgrades().filter((u) => !u.purchased && !u.expired);
  const newlyUnlocked = avail.filter((u) => !seenUnlockedUpgradeIds.has(u.id));
  if (newlyUnlocked.length === 0) return;

  newlyUnlocked.forEach((u) => seenUnlockedUpgradeIds.add(u.id));
  hasUnseenUpgrade = true;

  const btn = $('btn-upgrades');
  const badge = $('upg-new-badge');
  badge.classList.remove('hidden');
  btn.classList.remove('jiggle', 'has-new');
  void btn.offsetWidth;
  btn.classList.add('jiggle');

  // 触发侧边探头主角 + 灵光一闪气泡（4秒后自动彻底退场，不占用卡片高度）
  const first = newlyUnlocked[0];
  const cleanTitle = first.name.replace(/^突然想到：/, '');
  const bubbleMsg =
    newlyUnlocked.length > 1
      ? `${cleanTitle}（还有 ${newlyUnlocked.length - 1} 个念头）`
      : cleanTitle;
  showPeekIdea(bubbleMsg);
}

function markUpgradesSeen() {
  hasUnseenUpgrade = false;
  $('upg-new-badge').classList.add('hidden');
  $('btn-upgrades').classList.remove('jiggle', 'has-new');
  hidePeekIdea(true);
}

let verticalTickerTimer = null;

function stopVerticalTicker() {
  clearInterval(verticalTickerTimer);
  verticalTickerTimer = null;
}

function renderDeltaChips(container, eff = {}) {
  stopVerticalTicker();
  container.innerHTML = '';

  const hairVal = typeof eff.hair === 'number' ? eff.hair : eff.sanity;
  const rawItems = [
    { key: 'cost', val: eff.cost, label: '花销', invert: true },
    { key: 'hair', val: hairVal, label: '发量', invert: false },
    { key: 'quality', val: eff.quality, label: '质量', invert: false },
    { key: 'foremanPatience', val: eff.foremanPatience, label: '耐心', invert: false },
    { key: 'partnerHarmony', val: eff.partnerHarmony, label: '默契', invert: false },
    { key: 'delayDays', val: eff.delayDays, label: '延期', invert: true },
  ].filter((x) => x.val);

  if (rawItems.length === 0) return;

  const chipSpecs = rawItems.map(({ key, val, label, invert }) => {
    const isGood = invert ? val < 0 : val > 0;
    let text = '';
    if (key === 'cost') text = `${val > 0 ? '-' : '+'}${fmtMoney(Math.abs(val))}`;
    else if (key === 'delayDays') text = val > 0 ? `多耗工期+${val}天` : `省工期${Math.abs(val)}天`;
    else text = trendText(label, val);
    return { text, cls: `delta-chip ${isGood ? 'pos' : 'neg'}` };
  });

  // 等同一排左右徽章（⚡ 刚刚发生 / 避坑清单）布局完成后，按真实可用像素宽度动态排版
  requestAnimationFrame(() => {
    stopVerticalTicker();
    container.innerHTML = '';

    const GAP = 5;
    const availWidth = container.clientWidth || 180;

    // 1. 创建隐藏测量行测出每个胶囊的真实像素宽
    const probe = document.createElement('div');
    probe.className = 'deltas-vrow';
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    probe.style.width = 'max-content';
    const probeEls = chipSpecs.map((c) => {
      const span = document.createElement('span');
      span.className = c.cls;
      span.textContent = c.text;
      probe.appendChild(span);
      return span;
    });
    container.appendChild(probe);
    const widths = probeEls.map((el) => Math.ceil(el.getBoundingClientRect().width));
    probe.remove();

    // 2. 按真实可用宽度贪心分行：一排装得下则仅 1 排静止展示；超出才自动折入第二排及后续行
    const rows = [];
    let curRow = [];
    let curWidth = 0;
    chipSpecs.forEach((chip, i) => {
      const w = widths[i];
      const nextWidth = curRow.length === 0 ? w : curWidth + GAP + w;
      if (curRow.length > 0 && nextWidth > availWidth) {
        rows.push(curRow);
        curRow = [chip];
        curWidth = w;
      } else {
        curRow.push(chip);
        curWidth = nextWidth;
      }
    });
    if (curRow.length > 0) rows.push(curRow);

    const track = document.createElement('div');
    track.className = 'deltas-vtrack';

    const appendRow = (rowChips) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'deltas-vrow';
      rowChips.forEach((c) => {
        const span = document.createElement('span');
        span.className = c.cls;
        span.textContent = c.text;
        rowEl.appendChild(span);
      });
      track.appendChild(rowEl);
    };

    rows.forEach(appendRow);
    container.appendChild(track);

    // 3. 仅当一排装不下（rows.length > 1）时启用垂直平滑上下轮播；一排装得下绝不滚动
    if (rows.length > 1) {
      appendRow(rows[0]);
      const ROW_H = 24;
      let step = 0;
      let paused = false;

      container.onmouseenter = () => { paused = true; };
      container.onmouseleave = () => { paused = false; };

      verticalTickerTimer = setInterval(() => {
        if (paused) return;
        step += 1;
        track.style.transition = 'transform 0.42s cubic-bezier(0.25, 0.8, 0.25, 1)';
        track.style.transform = `translateY(-${step * ROW_H}px)`;

        if (step >= rows.length) {
          setTimeout(() => {
            track.style.transition = 'none';
            track.style.transform = 'translateY(0)';
            step = 0;
          }, 440);
        }
      }, 2000);
    }
  });
}

function flashLiveFeed() {
  const feed = $('live-feed');
  feed.classList.remove('flash');
  void feed.offsetWidth;
  feed.classList.add('flash');
}

function updateLiveFeedSimple({ label, outcome, deltas }) {
  $('feed-label').textContent = label;
  renderDeltaChips($('feed-deltas'), deltas);
  $('feed-outcome').textContent = outcome;
  $('feed-npc').classList.add('hidden');
  $('feed-tip').classList.add('hidden');
  $('feed-checklist').classList.add('hidden');
  $('btn-feed-toggle').classList.add('hidden');
  flashLiveFeed();
}

function updateLiveFeedFromDecision(fb, eff) {
  $('feed-label').textContent = '⚡ 刚刚发生';
  renderDeltaChips($('feed-deltas'), eff);
  $('feed-outcome').textContent = fb.outcomeText;

  const npcEl = $('feed-npc');
  if (fb.npcIntervention) {
    npcEl.classList.remove('hidden');
    const isForeman = /工长/.test(fb.npcIntervention.speakerName || '');
    const avatarHtml = isForeman
      ? '<img class="feed-npc-avatar pixel-sprite" src="./assets/characters/foreman_portrait.png" alt="工长" />'
      : '';
    npcEl.innerHTML = `${avatarHtml}<span><strong>💬 ${fb.npcIntervention.speakerName}：</strong>${fb.npcIntervention.text}</span>`;
  } else {
    npcEl.classList.add('hidden');
  }

  const tipEl = $('feed-tip');
  if (fb.proSummary) {
    tipEl.classList.remove('hidden');
    tipEl.innerHTML = `<strong>📘 避坑要点：</strong>${fb.proSummary}`;
  } else {
    tipEl.classList.add('hidden');
  }

  const ul = $('feed-checklist');
  const toggleBtn = $('btn-feed-toggle');
  ul.innerHTML = '';
  ul.classList.add('hidden');
  if (Array.isArray(fb.proChecklist) && fb.proChecklist.length > 0) {
    fb.proChecklist.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    toggleBtn.classList.remove('hidden');
    toggleBtn.textContent = '避坑清单 ▾';
  } else {
    toggleBtn.classList.add('hidden');
  }

  flashLiveFeed();
}

let bossRun = null;

function clearBossRunTimers(runObj) {
  if (!runObj) return;
  clearInterval(runObj.timerId);
  clearInterval(runObj.watchdogId);
  clearTimeout(runObj.autoFailTimer);
  clearTimeout(runObj.autoCloseTimer);
}

function openBossModal(boss) {
  clearBossRunTimers(bossRun);
  if (bossRun?.controller) bossRun.controller.stop();

  bossRun = {
    boss,
    remainingSec: boss.timeLimitSec,
    foundCount: 0,
    mistakes: 0,
    hintsLeft: boss.hintsAvailable,
    ended: false,
    locked: false,
    zeroFaultSince: null,
    pendingResult: null,
    timerId: null,
    watchdogId: null,
    autoFailTimer: null,
    autoCloseTimer: null,
    controller: null,
  };

  $('boss-title').textContent = boss.title.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '');
  $('boss-subtitle').textContent = boss.subtitle;

  const mods = $('boss-modifiers');
  mods.innerHTML = boss.modifiers
    .map((m) => {
      const ico =
        m.type === 'buff'
          ? '<img class="boss-mod-ico pixel-sprite" src="./assets/boss/common/icon_buff.png" alt="" />'
          : m.type === 'debuff'
          ? '<img class="boss-mod-ico pixel-sprite" src="./assets/boss/common/icon_debuff.png" alt="" />'
          : '';
      return `<span class="boss-mod-chip ${m.type || ''}">${ico}<span>${m.text}</span></span>`;
    })
    .join('');

  const stageEl = $('boss-stage');
  stageEl.style.pointerEvents = '';
  $('boss-result-bar').classList.add('hidden');
  $('btn-boss-finish').classList.add('hidden');
  updateBossHud();

  const lockStageForFailure = (found, mistakes) => {
    if (!bossRun || bossRun.locked || bossRun.ended) return;
    bossRun.locked = true;
    bossRun.zeroFaultSince = bossRun.zeroFaultSince || Date.now();
    stageEl.style.pointerEvents = 'none';
    if (bossRun.controller) bossRun.controller.stop();
    // 延迟 450ms 让玩家看清最后一次误判红框提示，随后自动结算并关闭小游戏弹窗
    bossRun.autoFailTimer = setTimeout(() => {
      if (!bossRun || bossRun.ended) return;
      concludeBossRun({
        foundCount: found,
        totalHazards: bossRun.boss.totalHazards,
        mistakes,
        timedOut: false,
        autoClose: true,
      });
    }, 450);
  };

  // 挂载对应的写实微玩法（8 套玩法自动分发）
  bossRun.controller = mountBossMinigame(stageEl, boss, {
    onProgress: (found, mistakes) => {
      if (!bossRun || bossRun.ended) return;
      bossRun.foundCount = found;
      bossRun.mistakes = mistakes;
      updateBossHud();

      const remainingFaults = bossRun.boss.maxMistakes - mistakes;
      if (remainingFaults <= 0) {
        lockStageForFailure(found, mistakes);
      }
    },
    onComplete: ({ foundCount, totalHazards, mistakes, timedOut }) => {
      if (!bossRun || bossRun.ended) return;
      const isFaultFail = (bossRun.boss.maxMistakes - mistakes) <= 0 && foundCount < totalHazards;
      if (isFaultFail) {
        bossRun.foundCount = foundCount;
        bossRun.mistakes = mistakes;
        updateBossHud();
        lockStageForFailure(foundCount, mistakes);
        return;
      }
      concludeBossRun({ foundCount, totalHazards, mistakes, timedOut, autoClose: false });
    },
  });

  $('modal-boss').classList.remove('hidden');

  if (!boss.noTimer && boss.timeLimitSec > 0) {
    bossRun.timerId = setInterval(() => {
      if (!bossRun || bossRun.ended) return;
      bossRun.remainingSec -= 1;
      updateBossHud();
      if (bossRun.remainingSec <= 0) {
        concludeBossRun({
          foundCount: bossRun.foundCount,
          totalHazards: bossRun.boss.totalHazards,
          mistakes: bossRun.mistakes,
          timedOut: true,
          autoClose: false,
        });
      }
    }, 1000);
  }

  // 兜底防卡死看门狗：若出现 remainingFaults <= 0 且待揪隐患 > 0 超过 1 秒未结算，强制触发失败结算并清理遮罩
  bossRun.watchdogId = setInterval(() => {
    if (!bossRun || bossRun.ended) return;
    const remainingFaults = bossRun.boss.maxMistakes - bossRun.mistakes;
    const unresolvedCount = bossRun.boss.totalHazards - bossRun.foundCount;
    if (remainingFaults <= 0 && unresolvedCount > 0) {
      if (!bossRun.zeroFaultSince) bossRun.zeroFaultSince = Date.now();
      if (Date.now() - bossRun.zeroFaultSince >= 1000) {
        concludeBossRun({
          foundCount: bossRun.foundCount,
          totalHazards: bossRun.boss.totalHazards,
          mistakes: bossRun.mistakes,
          timedOut: false,
          autoClose: true,
        });
      }
    }
  }, 250);
}

function updateBossHud() {
  if (!bossRun) return;
  const { boss, remainingSec, foundCount, mistakes, hintsLeft } = bossRun;
  const timerEl = $('boss-timer');
  const timerIco = timerEl?.querySelector('.boss-timer-ico');
  const timerValEl = $('boss-timer-val');
  if (boss.noTimer) {
    if (timerIco) timerIco.classList.add('hidden');
    if (timerValEl) timerValEl.textContent = '📋 不限时';
    timerEl.classList.remove('urgent');
    timerEl.classList.add('no-timer');
  } else {
    if (timerIco) timerIco.classList.remove('hidden');
    if (timerValEl) timerValEl.textContent = `${Math.max(0, remainingSec)}s`;
    timerEl.classList.remove('no-timer');
    timerEl.classList.toggle('urgent', remainingSec <= 6 && !bossRun.ended);
  }

  $('boss-left').textContent = Math.max(0, boss.totalHazards - foundCount);
  $('boss-mistakes').textContent = Math.max(0, boss.maxMistakes - mistakes);
  $('boss-hints-left').textContent = hintsLeft;
  $('btn-boss-hint').disabled = bossRun.ended || hintsLeft <= 0;
}

function useBossHint() {
  if (!bossRun || bossRun.ended || bossRun.hintsLeft <= 0 || !bossRun.controller) return;
  const used = bossRun.controller.useHint();
  if (used) {
    bossRun.hintsLeft -= 1;
    updateBossHud();
  }
}

function concludeBossRun({ foundCount, totalHazards, mistakes, timedOut, autoClose = false }) {
  if (!bossRun || bossRun.ended) return;
  bossRun.ended = true;
  clearBossRunTimers(bossRun);
  if (bossRun.controller) bossRun.controller.stop();
  $('boss-stage').style.pointerEvents = 'none';

  const res = engine.resolveBossChallenge({
    foundCount,
    totalHazards,
    mistakes,
    timedOut,
  });
  bossRun.pendingResult = res;

  const bar = $('boss-result-bar');
  const sealSrc = res.perfect
    ? './assets/boss/common/icon_check.png'
    : './assets/boss/common/icon_cross.png';
  bar.innerHTML = `<img class="boss-result-ico pixel-sprite" src="${sealSrc}" alt="" /><span>${res.summary}</span>`;
  bar.className = `boss-result-bar ${res.perfect ? 'win' : 'lose'}`;
  const finishBtn = $('btn-boss-finish');
  finishBtn.textContent = res.perfect
    ? '✅ 确认验收结果，继续装修'
    : '💸 接受返工扣款，继续装修';
  finishBtn.classList.remove('hidden');
  updateBossHud();

  if (autoClose) {
    finishBossModal();
  }
}

function finishBossModal() {
  if (!bossRun || !bossRun.pendingResult) return;
  const res = bossRun.pendingResult;
  const st = res.state;
  clearBossRunTimers(bossRun);
  $('boss-stage').style.pointerEvents = '';
  $('modal-boss').classList.add('hidden');
  bossRun = null;

  renderHudOnly();
  triggerHudFeedback(res.effectsApplied || {});
  updateLiveFeedSimple({
    label: res.perfect ? '🏆 突击验收通关' : '⚠️ 验收失败 · 强制返工',
    outcome: res.summary,
    deltas: res.effectsApplied || {},
  });

  if (st.status === 'pending_sponsor') {
    openSponsorModal(st);
  } else if (st.status === 'pending_revive') {
    openReviveModal(st);
  } else if (st.status === 'finished' || st.status === 'failed') {
    renderEnding(st.ending);
    switchScreen('ending');
  } else if (res.needsReworkRetry && st.activeBoss) {
    openBossModal(st.activeBoss);
  } else {
    renderCardOnly();
    checkNewUpgradeUnlock(false);
  }
}

function resumeAfterSponsorOrRevive(st) {
  if (!st) return;
  if (st.status === 'pending_revive') {
    openReviveModal(st);
  } else if (st.status === 'finished' || st.status === 'failed') {
    renderEnding(st.ending);
    switchScreen('ending');
  } else if (st.status === 'BOSS_STAGE' && st.activeBoss) {
    renderHudOnly();
    openBossModal(st.activeBoss);
  } else {
    renderPlayState();
    checkNewUpgradeUnlock(false);
  }
}

function openSponsorModal(st) {
  const offer = st.pendingSponsorOffer;
  if (!offer) return;
  showToast('🏦 预算超支已自动申请装修贷，背债压力开启（工期 +5 天）！');
  $('rev-emoji').textContent = '👵👴💰';
  $('rev-fail-badge').textContent = `已自动办理装修贷 · 上限抬高至 ${fmtMoney(offer.roundedBudgetCap)}`;
  $('rev-title').textContent = '是否接受老夫妻的 ¥25,000 急救赞助？';
  $('rev-desc').textContent = `当前总花费已达 ${fmtMoney(offer.spent)}，系统已自动向上取整办理装修贷（预算上限 → ${fmtMoney(offer.roundedBudgetCap)}，工期 +5 天，后续每回合掉发并降档）。隔壁善良的老夫妻愿意再赞助 ¥25,000 直接叠加到新上限（可达 ${fmtMoney(offer.roundedBudgetCap + offer.sponsorAmount)}），注意：新上限一旦再次花超将立刻资金链断裂烂尾！`;
  $('btn-accept-revive').textContent = '📺 接受赞助（上限再 +¥25,000）';
  $('btn-reject-revive').textContent = '暂不需要，硬扛当前上限';
  $('modal-revive').classList.remove('hidden');
}

function openReviveModal(st) {
  const meta = st.pendingFailureMeta;
  if (!meta) return;
  $('rev-emoji').textContent = meta.emoji;
  $('rev-fail-badge').textContent = meta.failTitle;
  $('rev-title').textContent = meta.reviveTitle;
  $('rev-desc').textContent = meta.reviveDesc;
  $('btn-accept-revive').textContent = meta.reviveBtn;
  $('btn-reject-revive').textContent = '放弃急救，认栽停工';
  $('modal-revive').classList.remove('hidden');
}

function renderUpgradesModal() {
  const list = $('upgrades-list');
  list.innerHTML = '';
  // 排序：当前可安排 > 已安排上 > 已过施工节点
  const items = engine.getAvailableUpgrades().sort((a, b) => {
    const rank = (u) => (!u.purchased && !u.expired ? 0 : u.purchased ? 1 : 2);
    return rank(a) - rank(b) || b.unlockStage - a.unlockStage;
  });
  items.forEach((u) => {
    const div = document.createElement('div');
    div.className = `upg-item ${u.expired ? 'expired' : ''}`;
    const effChips = buildUpgradeEffectChipsHtml(u.effects);
    const btnLabel = u.purchased
      ? '已安排上'
      : u.expired
      ? u.expiredReason || '已过该环节，无法补加'
      : '立即安排上';
    div.innerHTML = `
      <div class="upg-head">
        <strong>${u.name}</strong>
        <span class="upg-cost">${fmtMoney(u.cost)}</span>
      </div>
      <p class="upg-desc">${u.tagline}</p>
      <div class="upg-effects">${effChips}</div>
      <button class="btn-buy" ${u.purchased || u.expired ? 'disabled' : ''}>${btnLabel}</button>
    `;
    const btn = div.querySelector('.btn-buy');
    if (!u.purchased && !u.expired) {
      btn.addEventListener('click', () => {
        const res = engine.purchaseUpgrade(u.id);
        if (!res.ok) {
          showToast(res.reason);
          return;
        }
        renderUpgradesModal();
        renderPlayState();
        triggerHudFeedback({ cost: u.cost, ...(u.effects || {}) });
        updateLiveFeedSimple({
          label: '💡 灵机一动',
          outcome: `临时改主意安排了【${u.name.replace(/^突然想到：/, '')}】${u.proNote || ''}`,
          deltas: { cost: u.cost, ...(u.effects || {}) },
        });
        if (res.failureReason) {
          $('modal-upgrades').classList.add('hidden');
          const st = engine.getPublicState();
          if (st.status === 'pending_sponsor') openSponsorModal(st);
          else if (st.status === 'pending_revive') openReviveModal(st);
          else {
            renderEnding(st.ending);
            switchScreen('ending');
          }
        }
      });
    }
    list.appendChild(div);
  });
}

function buildUpgradeEffectChipsHtml(eff = {}) {
  const hairVal = typeof eff.hair === 'number' ? eff.hair : eff.sanity;
  const items = [
    [eff.quality, '工程质量'],
    [hairVal, '我的发量'],
    [eff.foremanPatience, '工长耐心'],
    [eff.partnerHarmony, '对象默契'],
  ];
  return items
    .filter(([v]) => v)
    .map(([v, name]) => `<span class="delta-chip pos">${trendText(name, v)}</span>`)
    .join('');
}

function renderCodexModal() {
  const summary = engine.getCodexSummary();
  $('codex-progress').textContent = `${summary.unlockedCount}/${summary.targetFullCount}`;
  $('codex-disclaimer').textContent = summary.disclaimer;
  const list = $('codex-list');
  list.innerHTML = '';
  if (summary.unlockedCards.length === 0) {
    list.innerHTML = '<p class="sheet-tip">还没有解锁任何图鉴，先开一局边玩边攒《避坑图鉴》吧！</p>';
    return;
  }
  summary.unlockedCards.forEach((c) => {
    const div = document.createElement('div');
    div.className = 'codex-item';
    const itemsHtml = (c.proGuide?.checklist || []).map((t) => `<li>${t}</li>`).join('');
    div.innerHTML = `
      <strong>[阶段 ${c.stage}] ${c.proGuide?.title || c.title}</strong>
      <p class="upg-desc">${c.proGuide?.summary || ''}</p>
      <ul class="fb-pro-list">${itemsHtml}</ul>
    `;
    list.appendChild(div);
  });
}

function renderEnding(ending) {
  if (!ending) return;
  // 坏结局（烂尾停工 / 秃头出走 / 租房露宿等）自动将 BGM 平滑压低至 0.15，避免与惨烈结局出戏
  audioManager.setMood(ending.tier === 'disaster' ? 'disaster' : 'normal');
  $('end-style-badge').textContent = `${ending.dominantStyleName} · ${ending.tierLabel}`;
  $('end-tier-title').textContent =
    ending.tier === 'masterpiece'
      ? '🏆 黄金大片级完美交房！'
      : ending.tier === 'standard'
      ? '🏠 温馨实用级顺利入住！'
      : ending.tier === 'basic'
      ? '🩹 勉强凑合级战损房'
      : `💀 ${ending.tierLabel}`;

  const stamps = $('end-stamps');
  stamps.innerHTML = '';
  ending.stamps.forEach((s) => {
    const span = document.createElement('span');
    span.className = `stamp-tag ${s.includes('纯自力更生') ? 'pure' : ''}`;
    span.textContent = s;
    stamps.appendChild(span);
  });

  // 效果图映射与两级降级展示（优先回退 ./assets/rooms/disaster.jpg，再退回占位图标）
  const img = $('end-room-img');
  const fb = $('end-room-fallback');
  const fallbackSrc = `./${ending.fallbackDisasterImage || 'assets/rooms/disaster.jpg'}`;
  const primarySrc = `./${ending.imagePath}`;
  let triedFallback = false;

  $('end-room-path').textContent = ending.imagePath;
  img.style.display = 'none';
  fb.style.display = 'block';
  img.onload = () => {
    img.style.display = 'block';
    fb.style.display = 'none';
  };
  img.onerror = () => {
    if (!triedFallback && primarySrc !== fallbackSrc) {
      triedFallback = true;
      img.src = fallbackSrc;
      return;
    }
    img.style.display = 'none';
    fb.style.display = 'block';
  };
  img.src = primarySrc;

  const bars = ending.statusBars || {};
  $('end-stats').innerHTML = `
    <div class="ending-stat-box">总花费：<strong>${fmtMoney(ending.spent)}</strong></div>
    <div class="ending-stat-box">预算占比：<strong>${(ending.spentRatio * 100).toFixed(1)}%</strong></div>
    <div class="ending-stat-box">工程质量：<strong>${bars.quality?.label || '已验收'}</strong></div>
    <div class="ending-stat-box">我的发量：<strong>${bars.hair?.label || '稳住'}</strong></div>
    <div class="ending-stat-box">实际工期：<strong>${ending.metrics.elapsedDays} 天</strong></div>
    <div class="ending-stat-box">对象默契：<strong>${bars.partnerHarmony?.label || '稳定'}</strong></div>
  `;

  const rankText = ending.eligibleForPureProvinceRank
    ? '🏅 已计入本省【纯自力更生装修榜】！'
    : ending.tier === 'disaster'
    ? '📌 翻车坏结局不计入省份通关榜，总结教训再来一局雪耻吧！'
    : '📌 本局使用过复活道具或经历过返工降档，已盖章留档，无缘纯自力更生榜。';
  $('end-rank-note').textContent = ending.endingSummary
    ? `${ending.endingSummary} ${rankText}`
    : rankText;

  const pList = $('end-personas-list');
  pList.innerHTML = '';
  ending.revealedPersonas.forEach((p) => {
    const div = document.createElement('div');
    div.className = `persona-reveal-item ${p.alignment}`;
    div.innerHTML = `<strong>${p.roleName} · ${p.alignment === 'good' ? '✅ 真队友' : '😈 坏人设'}（${p.archetype}）</strong><br />${p.revealSummary}`;
    pList.appendChild(div);
  });
}

initApp();
