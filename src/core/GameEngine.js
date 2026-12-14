/**
 * 《装修避坑模拟器》核心游戏引擎 (GameEngine.js)
 * 兼容微信小游戏 (wx.getStorageSync / wx.setStorageSync) 与浏览器 (localStorage) 及 Node.js 环境。
 */

export const DISCLAIMER_TEXT =
  '免责声明：本避坑清单与装修常识仅作通用家装经验参考。各地施工规范、物业规定及市场人工材料报价存在差异，具体施工验收与合同约定请以当地现行标准、持证专业人员现场评估及正式书面合同为准。';

export const STAGES = [
  { id: 1, key: 'inspection', name: '验房' },
  { id: 2, key: 'company', name: '找装修公司' },
  { id: 3, key: 'kickoff', name: '开工' },
  { id: 4, key: 'demolition', name: '拆除阶段' },
  { id: 5, key: 'plumbing_electric', name: '水电隐蔽工程' },
  { id: 6, key: 'masonry', name: '瓦工' },
  { id: 7, key: 'carpentry', name: '木工' },
  { id: 8, key: 'painting', name: '油漆工' },
  { id: 9, key: 'installation', name: '安装工程' },
  { id: 10, key: 'soft_decor', name: '软装进场' },
  { id: 11, key: 'furniture_appliance', name: '家具家电' },
];

export const STYLES = {
  modern: { key: 'modern', name: '现代极简' },
  wood: { key: 'wood', name: '温馨原木' },
  cream: { key: 'cream', name: '法式奶油' },
  vintage: { key: 'vintage', name: '复古中古' },
};

export const STORAGE_KEYS = {
  UNLOCKED_CARDS: 'jfqsj_lv1_unlocked_cards_v1',
  ACHIEVEMENTS: 'jfqsj_lv1_achievements_v1',
  PROVINCE_RANK: 'jfqsj_lv1_pure_province_rank_v1',
  RECENT_BOSS_GAMES: 'jfqsj_lv1_recent_boss_games_v1',
  RECENT_SABOTAGE_EVENTS: 'jfqsj_lv1_recent_sabotage_events_v1',
};

export const CODEX_MILESTONES = [
  { count: 15, title: '装修入门：避坑图鉴已收录 15 条' },
  { count: 33, title: '半个内行：避坑图鉴收集过半 (33/66)' },
  { count: 50, title: '反套路达人：避坑图鉴突破 50 条' },
  { count: 66, title: '满级老甲方：66 条避坑图鉴全集齐！' },
];

export const STATUS_DESCRIPTORS = {
  hair: [
    { min: 75, label: '浓密茂盛', level: 'good' },
    { min: 50, label: '掉发明显', level: 'warn' },
    { min: 25, label: '发际线告急', level: 'orange' },
    { min: 0, label: '秃头边缘', level: 'danger' },
  ],
  quality: [
    { min: 75, label: '严丝合缝', level: 'good' },
    { min: 50, label: '略有瑕疵', level: 'warn' },
    { min: 25, label: '隐患重重', level: 'orange' },
    { min: 0, label: '危房边缘', level: 'danger' },
  ],
  foremanPatience: [
    { min: 75, label: '干劲十足', level: 'good' },
    { min: 50, label: '略显烦躁', level: 'warn' },
    { min: 25, label: '随时撂挑子', level: 'orange' },
    { min: 0, label: '准备跑路', level: 'danger' },
  ],
  partnerHarmony: [
    { min: 75, label: '同心协力', level: 'good' },
    { min: 50, label: '偶有拌嘴', level: 'warn' },
    { min: 25, label: '冷战边缘', level: 'orange' },
    { min: 0, label: '散伙危机', level: 'danger' },
  ],
};

export const FAILURE_META = {
  bankrupt: {
    emoji: '🏚️💸',
    failTitle: '烂尾停工坏结局 · 资金链断裂',
    failSummary: '装修款彻底见底（剩余预算 < 0），施工队连夜拉走工具撤场，90平新房变成半拉子工地！',
    reviveTitle: '隔壁善良的老夫妻出手赞助！',
    reviveDesc: '老夫妻看你们小两口装修实在太拼，愿意赞助 +¥25,000 应急周转（注意：使用复活急救后本局将无法冲击【黄金大片级】）！',
    reviveBtn: '📺 看广告接受老夫妻赞助 (+¥25,000)',
    stamp: '含老夫妻急救赞助',
  },
  hair_zero: {
    emoji: '🏥🧑‍🦲',
    failTitle: '气进医院坏结局 · 发量彻底清零',
    failSummary: '连续扯皮返工导致精神崩溃入院，工程全权委托外包后被彻底糊弄成战损房！',
    reviveTitle: '霸王级防脱生发液 + 假发片救急！',
    reviveDesc: '凌晨三点摸着锃亮的脑门差点崩溃，戴上假发片勉强稳住心神继续硬扛（使用复活急救后将无法获得最高档评级）！',
    reviveBtn: '📺 看广告戴上假发片续命（发量回血）',
    stamp: '假发片急救续命',
  },
  patience_zero: {
    emoji: '🏃‍♂️🧱',
    failTitle: '烂尾停工坏结局 · 工长连夜跑路',
    failSummary: '工长彻底撂挑子拉黑跑路，水电半拉子无人接盘，新房被迫停工烂尾！',
    reviveTitle: '连夜请工长吃顿大烧烤 + 散两条好烟！',
    reviveDesc: '一路狂奔到高铁站把扛着大锤的工长劝了回来（使用复活急救后将无法获得最高档评级）！',
    reviveBtn: '📺 看广告烧烤劝回工长（耐心回血）',
    stamp: '烧烤劝回工长',
  },
  quality_zero: {
    emoji: '🏚️👷',
    failTitle: '彻底翻车坏结局 · 豆腐渣停工返修',
    failSummary: '隐蔽工程与主材全线翻车，物业直接下达整改停工通知书！',
    reviveTitle: '托关系请来退休老监理连夜抢救！',
    reviveDesc: '退休老舅带着工具箱连夜赶来抢修止损（使用复活急救后将无法获得最高档评级）！',
    reviveBtn: '📺 看广告请退休老监理急救（质量回血）',
    stamp: '老监理急救通关',
  },
  harmony_zero: {
    emoji: '💔💐',
    failTitle: '装修装散伙坏结局 · 感情彻底破裂',
    failSummary: '连番超支和扯皮把最后一点耐心耗光，新房还没住进去人先散伙！',
    reviveTitle: '跪搓衣板 + 清空购物车深情求和！',
    reviveDesc: '连夜下单对象心心念念的礼物总算化解冷战（使用复活急救后将无法获得最高档评级）！',
    reviveBtn: '📺 看广告深情求和（默契回血）',
    stamp: '搓衣板续婚通关',
  },
  time_zero: {
    emoji: '⏰🧳',
    failTitle: '租房露宿坏结局 · 工期严重超期',
    failSummary: '实际工期超过 135 天，退租期限已到新房仍无法入住，被迫带着行李住进毛坯房！',
    reviveTitle: '房东大发慈悲宽限一个月免违约金！',
    reviveDesc: '好心房东听完血泪装修史多宽限 25 天（使用复活急救后将无法获得最高档评级）！',
    reviveBtn: '📺 看广告获房东宽限 (+25 天宽限)',
    stamp: '房东宽限续命',
  },
};

// 前期埋雷标签 -> 结构化隐患链映射（支持多点累积升级，中后期集中引爆高代价返工）
const TAG_TO_LATENT_RISK = {
  rubble_backfill_bath: {
    riskId: 'risk_waterproof_leak',
    reworkCardId: 'rework_waterproof_disaster',
    triggerStage: 8,
    reason: '拆除阶段图省事把碎砖渣直接倒进卫生间沉箱回填',
  },
  waterproof_failed_risk: {
    riskId: 'risk_waterproof_leak',
    reworkCardId: 'rework_waterproof_disaster',
    triggerStage: 8,
    reason: '瓦工阶段卫生间防水只刷一遍且跳过蓄水测试',
  },
  waterproof_short_test: {
    riskId: 'risk_waterproof_leak',
    reworkCardId: 'rework_waterproof_disaster',
    triggerStage: 9,
    reason: '瓦工阶段防水试水只泡半天匆忙贴砖',
  },
  skipped_plumbing_inspect: {
    riskId: 'risk_plumbing_burst',
    reworkCardId: 'rework_plumbing_disaster',
    triggerStage: 9,
    reason: '水电阶段跳过打压验收与管线留底直接水泥封槽',
  },
  thin_pipes_floor: {
    riskId: 'risk_plumbing_burst',
    reworkCardId: 'rework_plumbing_disaster',
    triggerStage: 9,
    reason: '水电阶段全屋选用薄壁管走地下埋隐患',
  },
  overloaded_circuits: {
    riskId: 'risk_plumbing_burst',
    reworkCardId: 'rework_plumbing_disaster',
    triggerStage: 9,
    reason: '水电阶段把厨房空调大功率电器串接同一根细线',
  },
  dead_wire_risk: {
    riskId: 'risk_plumbing_burst',
    reworkCardId: 'rework_plumbing_disaster',
    triggerStage: 9,
    reason: '水电阶段地面强行横平竖直绕远且大量直角弯头，埋下死线无法抽换隐患',
  },
  putty_not_removed: {
    riskId: 'risk_wall_tile_peel',
    reworkCardId: 'rework_wall_tile_disaster',
    triggerStage: 9,
    reason: '拆除阶段没铲除开发商劣质非耐水白灰直接覆盖施工',
  },
  wall_tile_cement_only: {
    riskId: 'risk_wall_tile_peel',
    reworkCardId: 'rework_wall_tile_disaster',
    triggerStage: 9,
    reason: '瓦工阶段用纯水泥砂浆硬贴不吸水的全瓷大墙砖',
  },
  putty_rushed_wet: {
    riskId: 'risk_wall_tile_peel',
    reworkCardId: 'rework_wall_tile_disaster',
    triggerStage: 10,
    reason: '油漆阶段腻子未干透就大风猛吹强行赶工覆刷',
  },
  skipped_primer_overdiluted: {
    riskId: 'risk_wall_tile_peel',
    reworkCardId: 'rework_wall_tile_disaster',
    triggerStage: 10,
    reason: '油漆阶段省掉封闭底漆且违规大量兑水刷面漆',
  },
  verbal_handover_only: {
    riskId: 'risk_size_clash',
    reworkCardId: 'rework_cabinet_size_disaster',
    triggerStage: 9,
    reason: '开工阶段只靠口头交底、未在墙地面画线确认尺寸',
  },
  wall_uneven_crack_risk: {
    riskId: 'risk_size_clash',
    reworkCardId: 'rework_cabinet_size_disaster',
    triggerStage: 9,
    reason: '油漆阶段靠衣柜和门洞墙面未找垂直平整直接靠手感刮',
  },
};

// 阶段 Boss 突击验收：三大节点共 8 套写实微玩法池
export const BOSS_MINIGAME_POOLS = {
  boss_plumbing: {
    stage: 5,
    relatedRiskId: 'risk_plumbing_burst',
    helpfulUpgrades: ['upg_s5_dedicated_lines', 'upg_s5_pre_filter'],
    helpfulTags: ['plumbing_verified_and_recorded', 'good_wiring_craft'],
    pitfallTags: ['bad_wiring_craft', 'overloaded_circuits', 'thin_pipes_floor', 'skipped_plumbing_inspect'],
    games: [
      {
        id: 'mg_s5_pressure',
        type: 'pressure_gauge',
        title: '⏱️ 《水管打压保压盯表》',
        subtitle: '盯紧水压表指针！忽略工长催促弹幕，仅在指针明显掉压闪红瞬间按下【抓拍掉压】！',
      },
      {
        id: 'mg_s5_breaker',
        type: 'breaker_panel',
        title: '⚡ 《强弱电回路拉闸排查》',
        subtitle: '逐个拨动配电箱空开测试反应，揪出“未分路串线”或“漏保失灵”的隐患回路！',
      },
      {
        id: 'mg_s5_waterproof',
        type: 'waterproof_stakeout',
        title: '💧 《48h 闭水蓄水盯梢》',
        subtitle: '先长按蓄水至 2~3cm 达标绿区，再盯紧 48h 闭水：抓出楼下真漏水与门缝工长偷加水！',
      },
    ],
  },
  boss_hardfinish: {
    stage: 8,
    relatedRiskId: 'risk_wall_tile_peel',
    helpfulUpgrades: ['upg_s4_steel_mesh', 'upg_s6_epoxy_grout', 'upg_s8_washable_paint'],
    helpfulTags: ['waterproof_verified', 'wall_tile_proper_adhesive', 'ceiling_craft_standard', 'wall_flat_and_mesh'],
    pitfallTags: ['rubble_backfill_bath', 'waterproof_failed_risk', 'wall_tile_cement_only', 'ceiling_crack_risk', 'putty_rushed_wet', 'wall_uneven_crack_risk'],
    games: [
      {
        id: 'mg_s8_hammer',
        type: 'hollow_hammer',
        title: '🔨 《响鼓锤敲砖辨空鼓》',
        subtitle: '先点砖块试敲听声（咚咚空响 vs 哒哒实心），确认空鼓后切【标记空鼓】揪出全部空砖！',
      },
      {
        id: 'mg_s8_ruler',
        type: 'ruler_gap',
        title: '📏 《靠尺贴墙查缝隙平整度》',
        subtitle: '逐个将 2m 靠尺贴上关键墙位测光斑，标记透光缝隙超过 3mm 的超标处！',
      },
      {
        id: 'mg_s8_sidelight',
        type: 'sidelight_wall',
        title: '💡 《侧向强光灯照墙面瑕疵》',
        subtitle: '暗光下移动斜射强光灯扫墙，限时点出显形的流坠、沙眼与波浪阴影！',
      },
    ],
  },
  boss_delivery: {
    stage: 10,
    relatedRiskId: 'risk_size_clash',
    helpfulUpgrades: ['upg_s6_odor_drain', 'upg_s9_soft_close_hardware', 'upg_s9_smart_lock', 'upg_s10_curtains_upgrade'],
    helpfulTags: ['install_order_optimal', 'sockets_verified_safe', 'premium_antimold_silicone', 'proper_initial_cleaning'],
    pitfallTags: ['install_order_chaos', 'moldy_silicone_trap', 'unsafe_sockets', 'kitchen_smoke_backflow', 'floor_scratched_install', 'acid_scratched_cleaning'],
    games: [
      {
        id: 'mg_s10_bill',
        type: 'bill_audit',
        title: '🧾 《竣工结算单逐条找茬》',
        subtitle: '拿起红笔逐条审单！划掉重复收费、虚报面积与未约定增项，别误划正规项目！',
      },
      {
        id: 'mg_s10_hardware',
        type: 'hardware_inspect',
        title: '🏡 《交房日通电通水总验收》',
        subtitle: '先合上总电闸与打开总水阀启动全屋设备，再点击揪出 4 处运转异常的隐患！',
      },
    ],
  },
};

const STAGE_TO_BOSS_ID = {
  5: 'boss_plumbing',
  8: 'boss_hardfinish',
  10: 'boss_delivery',
};

export function getStatusDescriptor(metricKey, value) {
  const table = STATUS_DESCRIPTORS[metricKey] || STATUS_DESCRIPTORS.quality;
  for (const row of table) {
    if (value >= row.min) return { ...row };
  }
  return { ...table[table.length - 1] };
}

const SOCIAL_GESTURE_POOLS = {
  // 阶段 1~2：验房/找公司（尚未开工，不涉及工长）
  preKickoff: [
    {
      text: '给对象顺路带了杯热奶茶顺顺毛，跑一天毛坯房的疲惫瞬间消了一半',
      effects: { partnerHarmony: 12, sanity: 4 },
    },
    {
      text: '给装修顾问和设计师带了两杯热咖啡聊方案，沟通气氛明显顺畅了不少',
      effects: { sanity: 10, quality: 3 },
    },
    {
      text: '顺手给物业管家提了袋应季水果套近乎，借图纸办手续一路绿灯',
      effects: { sanity: 10, partnerHarmony: 4, quality: 2 },
    },
  ],
  // 阶段 3~9：开工至安装工程（施工期，重点安抚工长耐心 +25）
  construction: [
    {
      text: '顺路带箱冰红茶放到工地阴凉处，招呼工长和师傅歇会儿解解渴',
      effects: { foremanPatience: 25, quality: 2 },
    },
    {
      text: '拎了两提矿泉水进门，顺口夸了句师傅们这活干得真利索',
      effects: { foremanPatience: 25, sanity: 2 },
    },
    {
      text: '大热天切个大冰西瓜端上楼，工地气氛瞬间融洽起来',
      effects: { foremanPatience: 25, quality: 3 },
    },
    {
      text: '给工长和师傅散了包好烟，蹲在门口拉了会儿家常',
      effects: { foremanPatience: 25, quality: 2 },
    },
  ],
  // 阶段 10~11：软装/家具家电收尾期
  finishing: [
    {
      text: '顺手买了束鲜花摆在客厅，提前庆祝小家马上就要圆满完工',
      effects: { partnerHarmony: 10, sanity: 8 },
    },
    {
      text: '给忙活半天的送装师傅递了冰饮料加个吉利小红包，收口调得格外仔细',
      effects: { partnerHarmony: 10, sanity: 8, quality: 3 },
    },
    {
      text: '和对象在新家楼下吃顿热乎小火锅犒劳自己，数月奔波的疲惫一扫而空',
      effects: { partnerHarmony: 10, sanity: 8 },
    },
  ],
};

// 坏人设偶尔抛出的“无害烟雾弹真科普”，防止玩家仅凭“给科普”就猜出真队友
const SMOKESCREEN_TRUE_TIPS = {
  foreman: [
    '顺嘴提醒一句：瓷砖进场记得先看包装盒上的色号和尺码批号是不是同一批，免得贴上墙深浅不一。',
    '插一嘴真事儿：卫生间门槛石铺贴前记得底下刷一道堵漏灵再刷防水，能挡住不少往外返潮的水汽。',
    '提醒你个小细节：乳胶漆兑水别超过桶身说明上限，兑太稀遮盖力差，深色漆还容易发花。',
  ],
  designer: [
    '顺便给你补个小常识：全屋色温尽量统一在 3500K~4000K 左右，冷白光和暖黄光混搭很容易显廉价。',
    '说个实在建议：衣柜挂衣区尽量多留长衣区和短衣区，少做深叠衣格，住进去半年你就知道叠衣服多反人类。',
    '提个醒：沙发和茶几之间至少留出 40~45 厘米过道，不然扫地机器人和人的腿都转不开身。',
  ],
  partner: [
    '我刚刷到一条靠谱经验：所有隐蔽工程照片别只存微信里，过期就没了，建个手机相册按房间归档最省心。',
    '对了，听说装门和铺地板的顺序要提前问好，不然门套底下缝隙太大或者门扇蹭地板很麻烦。',
    '我看别人说插座买带开关的放厨房小家电区特别实用，电饭煲烧水壶不用天天插拔插头。',
  ],
};

const NPC_PERSONA_POOL = {
  foreman: {
    roleName: '工长',
    good: {
      archetype: '靠谱老匠人',
      revealSummary: '手艺扎实、爱惜口碑，虽然脾气有点倔，但关键节点真会帮你把关止损。',
    },
    badList: [
      {
        archetype: '增项老油条',
        revealSummary: '报价时满口答应，进场后动不动就说“这个得加钱”，最爱在隐蔽工程里做文章。',
      },
      {
        archetype: '糊弄游击队',
        revealSummary: '同时接好几家工地，总想图省事赶工期，你不盯紧他就敢跳过工序。',
      },
    ],
  },
  designer: {
    roleName: '设计师',
    good: {
      archetype: '实战派主案',
      revealSummary: '懂施工也懂预算分配，会提前帮你规避尺寸打架和鸡肋网红造型。',
    },
    badList: [
      {
        archetype: '回扣推销员',
        revealSummary: '满嘴高级感，实际疯狂推高溢价指定主材，心思全在吃返点上。',
      },
      {
        archetype: '效果图画饼王',
        revealSummary: '效果图看着像杂志大片，落地尺寸全靠猜，出了问题就甩锅给工长。',
      },
    ],
  },
  partner: {
    roleName: '对象',
    good: {
      archetype: '理性神队友',
      revealSummary: '情绪稳定、账目清楚，逛建材城能帮你唱红白脸砍价，关键时刻头脑清醒。',
    },
    badList: [
      {
        archetype: '耳根子软选手',
        revealSummary: '销售一顿夸就容易上头，经常背着你答应加钱升级，事后还觉得捡了大便宜。',
      },
      {
        archetype: '网红滤镜狂魔',
        revealSummary: '刷到啥好看就想要啥，完全不管 90平 刚需预算和后期打扫难度。',
      },
    ],
  },
};

/**
 * 跨端存储适配器：微信小游戏 wx > 浏览器 localStorage > 内存 Map
 */
export class StorageAdapter {
  constructor() {
    this._memory = new Map();
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      this.mode = 'wx';
    } else if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      this.mode = 'localStorage';
    } else {
      this.mode = 'memory';
    }
  }

  get(key, fallback = null) {
    try {
      if (this.mode === 'wx') {
        const raw = wx.getStorageSync(key);
        if (raw === '' || raw === undefined || raw === null) return fallback;
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      }
      if (this.mode === 'localStorage') {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      }
      return this._memory.has(key) ? JSON.parse(this._memory.get(key)) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      if (this.mode === 'wx') {
        wx.setStorageSync(key, serialized);
      } else if (this.mode === 'localStorage') {
        localStorage.setItem(key, serialized);
      } else {
        this._memory.set(key, serialized);
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  remove(key) {
    try {
      if (this.mode === 'wx' && typeof wx.removeStorageSync === 'function') {
        wx.removeStorageSync(key);
      } else if (this.mode === 'localStorage') {
        localStorage.removeItem(key);
      } else {
        this._memory.delete(key);
      }
      return true;
    } catch (_err) {
      return false;
    }
  }
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function createRng(seed) {
  if (typeof seed !== 'number' || Number.isNaN(seed)) {
    return () => Math.random();
  }
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class GameEngine {
  constructor({ events = [], upgrades = [], storage = null, options = {} } = {}) {
    this.allEvents = Array.isArray(events) ? events : events.cards || [];
    this.crisisEvents = Array.isArray(events) ? [] : events.crisisCards || [];
    this.reworkEvents = Array.isArray(events) ? [] : events.reworkCards || [];
    this.sabotageEvents = Array.isArray(events) ? [] : events.sabotageCards || [];
    this.allUpgrades = Array.isArray(upgrades) ? upgrades : upgrades.upgrades || [];
    this.storage = storage || new StorageAdapter();

    this.config = {
      initialBudget: options.initialBudget ?? 110000,
      overrunTolerance: options.overrunTolerance ?? 0,
      sponsorAmount: options.sponsorAmount ?? 25000,
      normalDaysMin: options.normalDaysMin ?? 90,
      normalDaysMax: options.normalDaysMax ?? 100,
      graceDays: options.graceDays ?? 35, // 100 + 35 = 135 天绝对红线，超出即触发【租房露宿坏结局】
      daysPerTurn: options.daysPerTurn ?? 2,
      randomCardsPerStage: options.randomCardsPerStage ?? 3,
      maxComfortCount: options.maxComfortCount ?? 3,
      unseenCardWeightMultiplier: options.unseenCardWeightMultiplier ?? 5,
      maxStage: options.maxStage ?? 11,
    };

    this.unlockedCardIds = new Set(this.storage.get(STORAGE_KEYS.UNLOCKED_CARDS, []));
    this.rng = Math.random;
    this.state = null;
  }

  /**
   * 开启新的一局
   */
  startNewGame({
    playerGender = 'male',
    partnerGender = null,
    province = '未知省份',
    seed = null,
  } = {}) {
    const resolvedPartnerGender = partnerGender || (playerGender === 'male' ? 'female' : 'male');
    this.rng = createRng(seed);
    const personas = this._assignNpcPersonas();

    this.state = {
      status: 'playing', // playing | pending_revive | failed | finished
      pendingFailureReason: null,
      failureReason: null,
      playerGender,
      partnerGender: resolvedPartnerGender,
      province,
      currentStage: 1,
      initialBudget: this.config.initialBudget,
      budgetCap: this.config.initialBudget,
      overrunTolerance: this.config.overrunTolerance,
      spent: 0,
      sponsoredByElderlyCouple: false,
      hasTriggeredLoan: false,
      hasUsedSponsor: false,
      pendingSponsorOffer: null,
      revivedOnce: false,
      reviveStamps: [],
      eligibleForPureProvinceRank: true,
      metrics: {
        quality: 75,
        sanity: 80, // 对应“我的发量”
        foremanPatience: 70,
        partnerHarmony: 75,
        delayDays: 0,
        elapsedDays: 0,
        normalDaysMin: this.config.normalDaysMin,
        normalDaysMax: this.config.normalDaysMax,
        maxGraceDays: this.config.graceDays,
        maxAllowedDays: this.config.normalDaysMax + this.config.graceDays,
      },
      styleScores: {
        modern: 0,
        wood: 0,
        cream: 0,
        vintage: 0,
      },
      comfortRemaining: this.config.maxComfortCount,
      personas,
      tags: new Set(),
      usedMutexGroups: new Set(),
      seenCardsThisRun: new Set(),
      triggeredCrisisIds: new Set(),
      triggeredReworkIds: new Set(),
      triggeredSabotageIds: new Set(),
      sabotageSchedule: [],
      sabotageRunIds: [],
      recentSabotageHistorySnapshot: [],
      normalTurnsSinceLastCrisis: 2, // 全局危机冷却：任意 A/B 类危机触发后需间隔至少 2 个普通回合
      completedBossStages: new Set(),
      activeBoss: null,
      qualityCapped: false, // 小游戏失败返工后永久降档（无法再达到严丝合缝）
      bossFailCount: 0,
      foremanLeakCount: 0,
      materialCostMultiplier: 1.0, // 坏对象私自签单升级后提升至 1.15
      latentRisks: {},
      purchasedUpgradeIds: new Set(),
      stageDeck: [],
      stageDeckIndex: 0,
      history: [],
      ending: null,
    };

    this._planSabotageSchedule();
    this._prepareStage(1);
    return this.getPublicState();
  }

  /**
   * 3 坏 1 好隐藏人设分配：锁定每局必有 1 个 good，2 个 bad
   */
  _assignNpcPersonas() {
    const roles = ['foreman', 'designer', 'partner'];
    const goodIdx = Math.floor(this.rng() * roles.length);
    const goodRole = roles[goodIdx];
    const personas = {};

    for (const role of roles) {
      const def = NPC_PERSONA_POOL[role];
      if (role === goodRole) {
        personas[role] = {
          role,
          roleName: def.roleName,
          alignment: 'good',
          archetype: def.good.archetype,
          revealSummary: def.good.revealSummary,
          revealed: false,
        };
      } else {
        const badPick = def.badList[Math.floor(this.rng() * def.badList.length)];
        personas[role] = {
          role,
          roleName: def.roleName,
          alignment: 'bad',
          archetype: badPick.archetype,
          revealSummary: badPick.revealSummary,
          revealed: false,
        };
      }
    }
    return personas;
  }

  /**
   * 计算当前破产红线（允许 5% 正常超支）
   */
  getBankruptcyLine() {
    if (!this.state) return Math.round(this.config.initialBudget * (1 + this.config.overrunTolerance));
    return Math.round(this.state.budgetCap * (1 + this.state.overrunTolerance));
  }

  /**
   * 校验卡片是否满足前置标签、禁用标签、互斥组与性别条件
   */
  _isCardEligible(card) {
    if (!card || !this.state) return false;
    if (this.state.seenCardsThisRun.has(card.id)) return false;

    if (card.mutexGroup && this.state.usedMutexGroups.has(card.mutexGroup)) {
      return false;
    }

    if (Array.isArray(card.requiresTag) && card.requiresTag.length > 0) {
      for (const tag of card.requiresTag) {
        if (!this.state.tags.has(tag)) return false;
      }
    }

    if (Array.isArray(card.forbidsTag) && card.forbidsTag.length > 0) {
      for (const tag of card.forbidsTag) {
        if (this.state.tags.has(tag)) return false;
      }
    }

    if (card.genderFilter) {
      const { playerGender, partnerGender } = card.genderFilter;
      if (playerGender && playerGender !== this.state.playerGender) return false;
      if (partnerGender && partnerGender !== this.state.partnerGender) return false;
    }

    if (card.statCondition && !this._matchesStatCondition(card.statCondition)) {
      return false;
    }

    return true;
  }

  /**
   * 校验 statCondition（支持 hair/sanity, quality, foremanPatience/patience, partnerHarmony/trust, remainingDays）
   */
  _matchesStatCondition(cond) {
    if (!cond || !this.state) return true;
    const valMap = {
      hair: this.state.metrics.sanity,
      sanity: this.state.metrics.sanity,
      quality: this.state.metrics.quality,
      patience: this.state.metrics.foremanPatience,
      foremanPatience: this.state.metrics.foremanPatience,
      trust: this.state.metrics.partnerHarmony,
      partnerHarmony: this.state.metrics.partnerHarmony,
      remainingDays: this.state.metrics.remainingDays,
    };
    for (const [k, rule] of Object.entries(cond)) {
      const actual = valMap[k];
      if (typeof actual !== 'number') continue;
      if (typeof rule === 'object' && rule !== null) {
        if (typeof rule.lt === 'number' && !(actual < rule.lt)) return false;
        if (typeof rule.lte === 'number' && !(actual <= rule.lte)) return false;
        if (typeof rule.gt === 'number' && !(actual > rule.gt)) return false;
        if (typeof rule.gte === 'number' && !(actual >= rule.gte)) return false;
      } else if (typeof rule === 'number' && actual !== rule) {
        return false;
      }
    }
    return true;
  }

  /**
   * 检测中后期工序节点是否存在前期埋下的未解决隐患，自动引爆连锁返工事件
   */
  _maybeInjectReworkCard() {
    if (!this.state || this.state.status !== 'playing') return null;
    if (!Array.isArray(this.reworkEvents) || this.reworkEvents.length === 0) return null;

    const head = this.state.stageDeck[this.state.stageDeckIndex];
    if (head && (head.isRework || head.isCrisis)) return null;

    for (const risk of Object.values(this.state.latentRisks)) {
      if (risk.resolved || this.state.triggeredReworkIds.has(risk.reworkCardId)) continue;
      if (this.state.currentStage < risk.triggerStage) continue;

      const template = this.reworkEvents.find((c) => c.id === risk.reworkCardId);
      if (!template) continue;

      this.state.triggeredReworkIds.add(risk.reworkCardId);
      risk.resolved = true;

      const chainSummary = risk.reasons.map((r, i) => `${i + 1}. ${r}`).join('；');
      const instance = {
        ...template,
        isRework: true,
        riskChainSummary: chainSummary,
        riskSeverity: risk.severity,
      };
      this.state.stageDeck.splice(this.state.stageDeckIndex, 0, instance);
      return instance;
    }
    return null;
  }

  /**
   * 登记前期错误埋雷隐患（同类隐患多次叠加时 severity 自动升级）
   */
  _registerLatentRisksFromTags(tags = []) {
    if (!Array.isArray(tags) || !this.state) return;
    for (const tag of tags) {
      const mapping = TAG_TO_LATENT_RISK[tag];
      if (!mapping) continue;
      const existing = this.state.latentRisks[mapping.riskId];
      if (existing) {
        if (!existing.reasons.includes(mapping.reason)) {
          existing.reasons.push(mapping.reason);
          existing.severity += 1;
        }
        existing.triggerStage = Math.min(existing.triggerStage, mapping.triggerStage);
      } else {
        this.state.latentRisks[mapping.riskId] = {
          riskId: mapping.riskId,
          reworkCardId: mapping.reworkCardId,
          triggerStage: mapping.triggerStage,
          reasons: [mapping.reason],
          severity: 1,
          resolved: false,
        };
      }
    }
  }

  /**
   * 检测状态跌入危险区后，自动在下一回合插入专属危机关卡（受全局危机 2 回合冷却约束）
   */
  _maybeInjectCrisisCard() {
    if (!this.state || this.state.status !== 'playing') return null;
    if (!Array.isArray(this.crisisEvents) || this.crisisEvents.length === 0) return null;
    if ((this.state.normalTurnsSinceLastCrisis || 0) < 2) return null;

    // 若当前队头已经是危机关卡，则不重复叠加
    const head = this.state.stageDeck[this.state.stageDeckIndex];
    if (head && (head.isCrisis || head.isSabotage || head.isRework)) return null;

    for (const crisis of this.crisisEvents) {
      if (this.state.triggeredCrisisIds.has(crisis.id)) continue;
      if (typeof crisis.stageMin === 'number' && this.state.currentStage < crisis.stageMin) continue;
      if (crisis.statCondition && this._matchesStatCondition(crisis.statCondition)) {
        this.state.triggeredCrisisIds.add(crisis.id);
        this.state.stageDeck.splice(this.state.stageDeckIndex, 0, crisis);
        return crisis;
      }
    }
    return null;
  }

  /**
   * 读取最近 2 局已触发过的坏人设事件 ID，用于跨局防重复抽选
   */
  _getRecentSabotageHistory() {
    const raw = this.storage.get(STORAGE_KEYS.RECENT_SABOTAGE_EVENTS, []);
    const prevRuns = Array.isArray(raw)
      ? raw.filter((run) => Array.isArray(run) && run.length > 0).slice(-2)
      : [];
    const recentSet = new Set();
    prevRuns.forEach((run) => run.forEach((id) => recentSet.add(id)));
    return { prevRuns, recentSet };
  }

  _recordTriggeredSabotage(cardId) {
    if (!this.state || !cardId) return;
    if (!this.state.sabotageRunIds.includes(cardId)) {
      this.state.sabotageRunIds.push(cardId);
    }
    const prevKeep = (this.state.recentSabotageHistorySnapshot || []).slice(-1);
    this.storage.set(STORAGE_KEYS.RECENT_SABOTAGE_EVENTS, [...prevKeep, this.state.sabotageRunIds]);
  }

  _pickSabotageCardForRole(role, archetype, recentSet, excludedIds, slotPref = null) {
    const pool = this.sabotageEvents.filter((c) => c.role === role && !excludedIds.has(c.id));
    if (pool.length === 0) return null;

    // 优先抽取最近 2 局未触发过的新鲜事件；若全都在历史里则自动重置循环
    const freshPool = pool.filter((c) => !recentSet.has(c.id));
    const candidates = freshPool.length > 0 ? freshPool : pool;

    const scored = candidates.map((c) => {
      const archetypeMatch = Array.isArray(c.preferredArchetypes) && c.preferredArchetypes.includes(archetype) ? 6 : 0;
      const slotMatch = slotPref && c.slot === slotPref ? 3 : 0;
      return { card: c, score: archetypeMatch + slotMatch + this.rng() * 1.5 };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].card;
  }

  /**
   * 开局根据 3 坏 1 好隐藏人设，预分配本局坏人设事件池与随机触发窗口（阶段 + 回合偏移）
   */
  _planSabotageSchedule() {
    if (!this.state || !Array.isArray(this.sabotageEvents) || this.sabotageEvents.length === 0) return;

    const { prevRuns, recentSet } = this._getRecentSabotageHistory();
    this.state.recentSabotageHistorySnapshot = prevRuns;

    const schedule = [];
    const pickedIds = new Set();
    const randInt = (min, max) => min + Math.floor(this.rng() * (max - min + 1));

    // 1. 坏设计师：抽取 2 条，分别安排在 阶段 2~4 和 阶段 5~7 的随机回合触发
    const designer = this.state.personas?.designer;
    if (designer?.alignment === 'bad') {
      const earlyCard = this._pickSabotageCardForRole('designer', designer.archetype, recentSet, pickedIds, 'early');
      if (earlyCard) {
        pickedIds.add(earlyCard.id);
        schedule.push({
          cardId: earlyCard.id,
          role: 'designer',
          targetStage: randInt(2, 4),
          targetTurnOffset: randInt(0, 3),
          triggered: false,
        });
      }
      const lateCard = this._pickSabotageCardForRole('designer', designer.archetype, recentSet, pickedIds, 'late');
      if (lateCard) {
        pickedIds.add(lateCard.id);
        schedule.push({
          cardId: lateCard.id,
          role: 'designer',
          targetStage: randInt(5, 7),
          targetTurnOffset: randInt(0, 3),
          triggered: false,
        });
      }
    }

    // 2. 坏对象：抽取 1~2 条，安排在 阶段 3~6 内的随机回合触发（抽 2 条时错开不同阶段）
    const partner = this.state.personas?.partner;
    if (partner?.alignment === 'bad') {
      const partnerCount = randInt(1, 2);
      const stageCandidates = [3, 4, 5, 6];
      for (let i = 0; i < partnerCount; i++) {
        const card = this._pickSabotageCardForRole('partner', partner.archetype, recentSet, pickedIds);
        if (!card) break;
        pickedIds.add(card.id);
        const stageIdx = Math.floor(this.rng() * stageCandidates.length);
        const targetStage = stageCandidates.splice(stageIdx, 1)[0];
        schedule.push({
          cardId: card.id,
          role: 'partner',
          targetStage,
          targetTurnOffset: randInt(0, 3),
          triggered: false,
        });
      }
    }

    // 3. 坏工长：抽取 1 条，安排在 阶段 3~7 内的随机回合触发
    const foreman = this.state.personas?.foreman;
    if (foreman?.alignment === 'bad') {
      const card = this._pickSabotageCardForRole('foreman', foreman.archetype, recentSet, pickedIds);
      if (card) {
        pickedIds.add(card.id);
        schedule.push({
          cardId: card.id,
          role: 'foreman',
          targetStage: randInt(3, 7),
          targetTurnOffset: randInt(0, 3),
          triggered: false,
        });
      }
    }

    schedule.sort((a, b) => a.targetStage - b.targetStage || a.targetTurnOffset - b.targetTurnOffset);
    this.state.sabotageSchedule = schedule;
  }

  /**
   * 按本局预分配的动态窗口触发坏人设突发事件（受全局危机 2 回合冷却约束）
   */
  _maybeInjectPersonaSabotageCard() {
    if (!this.state || this.state.status !== 'playing') return null;
    if (!Array.isArray(this.state.sabotageSchedule) || this.state.sabotageSchedule.length === 0) return null;
    if ((this.state.normalTurnsSinceLastCrisis || 0) < 2) return null;

    const head = this.state.stageDeck[this.state.stageDeckIndex];
    if (head && (head.isRework || head.isCrisis || head.isSabotage)) return null;

    const stage = this.state.currentStage;
    const deckLen = this.state.stageDeck.length;

    for (const plan of this.state.sabotageSchedule) {
      if (plan.triggered || this.state.triggeredSabotageIds.has(plan.cardId)) continue;
      if (stage < plan.targetStage) continue;

      const effectiveOffset = Math.min(plan.targetTurnOffset, Math.max(0, deckLen - 1));
      const reachedWindow = stage > plan.targetStage || this.state.stageDeckIndex >= effectiveOffset;
      if (!reachedWindow) continue;

      const template = this.sabotageEvents.find((c) => c.id === plan.cardId);
      if (!template) {
        plan.triggered = true;
        continue;
      }

      plan.triggered = true;
      this.state.triggeredSabotageIds.add(template.id);
      this._recordTriggeredSabotage(template.id);

      const instance = {
        ...template,
        stage,
        isSabotage: true,
        isCrisis: true,
      };
      this.state.stageDeck.splice(this.state.stageDeckIndex, 0, instance);
      return instance;
    }

    return null;
  }

  _clampQuality(val) {
    const cap = this.state?.qualityCapped ? 74 : 100;
    return clamp(val, 0, cap);
  }

  /**
   * 按当前默契/耐心动态微调 NPC 对话语气
   */
  _applyDynamicTone(card, desc) {
    if (!card || !this.state || card.isCrisis) return desc;
    const sp = card.speaker || '';
    const patience = this.state.metrics.foremanPatience;
    const harmony = this.state.metrics.partnerHarmony;
    const partnerCall = this.state.partnerGender === 'female' ? '女朋友' : '男朋友';

    if (/工长|师傅|电工|水工|瓦工|木工|油漆|拆墙/.test(sp)) {
      if (patience < 35) return `（${sp}眉头紧锁，语气透着明显的不耐烦）${desc}`;
      if (patience >= 85) return `（${sp}干劲十足，满脸笑意地迎上来）${desc}`;
    } else if (/对象/.test(sp)) {
      if (harmony < 35) return `（${partnerCall}抱着胳膊，语气冷冰冰的）${desc}`;
      if (harmony >= 85) return `（${partnerCall}兴致勃勃地拉住你的胳膊）${desc}`;
    }
    return desc;
  }

  /**
   * 加权无放回抽卡：未解锁图鉴卡片施加 5 倍权重保底
   */
  _weightedDraw(pool, count) {
    const candidates = [...pool];
    const picked = [];
    const pickedMutex = new Set();

    while (picked.length < count && candidates.length > 0) {
      const valid = candidates.filter((c) => !c.mutexGroup || !pickedMutex.has(c.mutexGroup));
      if (valid.length === 0) break;

      let totalWeight = 0;
      const weights = valid.map((c) => {
        const unseenBoost = this.unlockedCardIds.has(c.id) ? 1 : this.config.unseenCardWeightMultiplier;
        const w = (c.baseWeight || 1) * unseenBoost;
        totalWeight += w;
        return w;
      });

      let roll = this.rng() * totalWeight;
      let chosenIdx = valid.length - 1;
      for (let i = 0; i < valid.length; i++) {
        roll -= weights[i];
        if (roll <= 0) {
          chosenIdx = i;
          break;
        }
      }

      const chosen = valid[chosenIdx];
      picked.push(chosen);
      if (chosen.mutexGroup) pickedMutex.add(chosen.mutexGroup);

      const removeIdx = candidates.findIndex((c) => c.id === chosen.id);
      if (removeIdx >= 0) candidates.splice(removeIdx, 1);
    }

    return picked;
  }

  /**
   * 按阶段构建牌堆：必出大账卡 + 工艺/人情/深坑池加权抽卡，按 order 施工顺序排序
   */
  _prepareStage(stageId) {
    this.state.currentStage = stageId;
    const stageCards = this.allEvents.filter((c) => c.stage === stageId && this._isCardEligible(c));

    const anchorCards = stageCards.filter((c) => c.isAnchor === true);
    const poolCards = stageCards.filter((c) => !c.isAnchor);

    // 若阶段有多张满足条件的大账卡，按 order 保留不互斥的大账卡
    const selectedAnchors = [];
    const anchorMutex = new Set();
    for (const a of anchorCards.sort((x, y) => (x.order ?? 999) - (y.order ?? 999))) {
      if (a.mutexGroup && anchorMutex.has(a.mutexGroup)) continue;
      selectedAnchors.push(a);
      if (a.mutexGroup) anchorMutex.add(a.mutexGroup);
    }

    const filteredPool = poolCards.filter((c) => !c.mutexGroup || !anchorMutex.has(c.mutexGroup));
    const drawnPool = this._weightedDraw(filteredPool, this.config.randomCardsPerStage);

    const deck = [...selectedAnchors, ...drawnPool].sort((a, b) => {
      const orderDiff = (a.order ?? 50) - (b.order ?? 50);
      if (orderDiff !== 0) return orderDiff;
      return a.isAnchor ? -1 : b.isAnchor ? 1 : 0;
    });

    this.state.stageDeck = deck;
    this.state.stageDeckIndex = 0;
    this._skipIneligibleDeckCards();
  }

  /**
   * 发牌前动态复检，防止同阶段前置选择刚写入的 tag/mutexGroup 与后续牌打架
   */
  _skipIneligibleDeckCards() {
    while (this.state.stageDeckIndex < this.state.stageDeck.length) {
      const nextCard = this.state.stageDeck[this.state.stageDeckIndex];
      if (this._isCardEligible(nextCard)) {
        return;
      }
      this.state.stageDeckIndex += 1;
    }
  }

  /**
   * 获取当前待决策事件卡
   */
  getCurrentCard() {
    if (!this.state || this.state.status !== 'playing') return null;
    this._skipIneligibleDeckCards();
    if (this.state.stageDeckIndex >= this.state.stageDeck.length) return null;

    const card = this.state.stageDeck[this.state.stageDeckIndex];
    const partnerCall = this.state.partnerGender === 'female' ? '女朋友' : '男朋友';
    const interpolate = (str) =>
      typeof str === 'string' ? str.replace(/\{partnerCall\}/g, partnerCall) : str;

    const visibleOptions = [];
    card.options.forEach((opt, idx) => {
      if (opt.requiresUpgrade) {
        const reqList = Array.isArray(opt.requiresUpgrade) ? opt.requiresUpgrade : [opt.requiresUpgrade];
        const met = reqList.every((upgId) => this.state.purchasedUpgradeIds.has(upgId));
        if (!met) return;
      }
      visibleOptions.push({
        index: idx,
        text: interpolate(opt.text),
        isUpgradeUnlock: Boolean(opt.requiresUpgrade),
      });
    });

    return {
      id: card.id,
      stage: card.stage || this.state.currentStage,
      stageName: STAGES.find((s) => s.id === (card.stage || this.state.currentStage))?.name || '',
      isAnchor: Boolean(card.isAnchor),
      isCrisis: Boolean(card.isCrisis),
      isRework: Boolean(card.isRework),
      riskChainSummary: card.riskChainSummary || null,
      riskSeverity: card.riskSeverity || 1,
      category: card.category || 'craft',
      title: interpolate(card.title),
      speaker: card.speaker || null,
      description: this._applyDynamicTone(card, interpolate(card.description)),
      options: visibleOptions,
    };
  }

  /**
   * 玩家做出选择
   */
  chooseOption(optionIndex) {
    if (!this.state || this.state.status !== 'playing') {
      throw new Error('当前游戏状态不允许做出选项决策');
    }

    const card = this.state.stageDeck[this.state.stageDeckIndex];
    if (!card) {
      throw new Error('当前没有可处理的事件卡');
    }
    const option = card.options[optionIndex];
    if (!option) {
      throw new Error(`无效的选项索引: ${optionIndex}`);
    }
    if (option.requiresUpgrade) {
      const reqList = Array.isArray(option.requiresUpgrade) ? option.requiresUpgrade : [option.requiresUpgrade];
      if (!reqList.every((upgId) => this.state.purchasedUpgradeIds.has(upgId))) {
        throw new Error('未满足该专属选项的前置增项条件');
      }
    }

    const effects = option.effects || {};
    const rawCost = effects.cost || 0;
    const rawHair = typeof effects.hair === 'number' ? effects.hair : (effects.sanity || 0);
    const rawDelay = effects.delayDays || 0;
    const rawQuality = effects.quality || 0;
    const isMajorNode = [4, 5, 6, 7, 9].includes(this.state.currentStage);
    const isPitfallOrCompromise =
      rawQuality <= -3 ||
      (Array.isArray(effects.addTags) && effects.addTags.some((t) => TAG_TO_LATENT_RISK[t]));
    const isHardDefend = !isPitfallOrCompromise && (rawCost < 0 || (rawQuality >= 3 && rawCost === 0));

    // === 一、放大日常剧情选项的状态资源变动幅度 ===
    let scaledCost = rawCost;
    let hairDelta = rawHair;
    let extraDelay = rawDelay;

    // 所有 isCrisis: true（含 A 类坏人设危机与 B 类四维通用危机）统一豁免通用数值放大器，严格按配置精准结算
    const isExemptFromAmplifier = Boolean(card.isSabotage || card.isCrisis);
    if (!isExemptFromAmplifier) {
      if (isPitfallOrCompromise) {
        // 普通踩坑/妥协：发量 -12~-18，预算 -6,000~-12,000；重大节点踩坑预算直跳 -15,000~-25,000
        hairDelta = rawHair < 0 ? clamp(Math.round(rawHair * 2.5), -18, -12) : -12;
        if (rawCost > 0) {
          scaledCost = isMajorNode
            ? clamp(Math.round(rawCost * 2.4), 15000, 25000)
            : clamp(Math.round(rawCost * 2.0), 6000, 12000);
        } else if (isMajorNode && rawQuality <= -6) {
          scaledCost = 15000;
        }
        // 只要前期妥协/接受增项或合同漏项，自动叠加 +12%~+20% 后续隐形增项溢出
        if (rawCost >= 3000 || rawQuality <= -5) {
          this.state.materialCostMultiplier = Math.min(1.65, Number(((this.state.materialCostMultiplier || 1) + 0.14).toFixed(2)));
        }
      } else if (isHardDefend) {
        // 硬刚维权/精准避坑：可挽回预算 +5,000~+10,000，但扯皮过程消耗发量 -8~-12
        if (rawCost < 0) {
          scaledCost = -clamp(Math.round(Math.abs(rawCost) * 2.0), 5000, 10000);
        }
        hairDelta = Math.min(rawHair, -(8 + Math.floor(this.rng() * 5)));
      } else if (rawCost > 0) {
        // 常规花销与升级项放大并触发轻微增项滚雪球
        scaledCost = isMajorNode
          ? Math.round(rawCost * 1.65)
          : Math.round(rawCost * 1.45);
        if (rawCost >= 4500) {
          this.state.materialCostMultiplier = Math.min(1.65, Number(((this.state.materialCostMultiplier || 1) + 0.12).toFixed(2)));
        }
      }

      // === 二、提高工期返工/改图/等料延误惩罚（小返工 +5~+8天，大项整改 +10~+15天） ===
      if (rawDelay > 0) {
        if (card.isRework || rawDelay >= 4) {
          extraDelay = clamp(Math.round(rawDelay * 2.2), 10, 15);
        } else {
          extraDelay = clamp(Math.round(rawDelay * 2.4), 5, 8);
        }
      }
    }

    if (typeof effects.bumpInflation === 'number') {
      this.state.materialCostMultiplier = Math.min(
        1.65,
        Number(((this.state.materialCostMultiplier || 1) + effects.bumpInflation).toFixed(2))
      );
    }

    const costMult = scaledCost > 0 && !isExemptFromAmplifier ? (this.state.materialCostMultiplier || 1) : 1;
    const cost = Math.round(scaledCost * costMult);

    // 1. 更新预算、工期与指标
    const baseTurnDays = card.isCrisis ? 1 : this.config.daysPerTurn;
    const daysConsumed = Math.max(0, baseTurnDays + extraDelay);

    // 更新全局危机冷却计数：解决任意危机卡后归零，需间隔至少 2 个普通回合才会插队下一张危机卡
    if (card.isCrisis || card.isSabotage) {
      this.state.normalTurnsSinceLastCrisis = 0;
    } else {
      this.state.normalTurnsSinceLastCrisis = (this.state.normalTurnsSinceLastCrisis || 0) + 1;
    }

    this.state.spent += cost;
    this.state.metrics.elapsedDays = Math.max(0, this.state.metrics.elapsedDays + daysConsumed);
    if (extraDelay > 0) {
      this.state.metrics.delayDays += extraDelay;
    }

    // 超出常规工期进入宽限预警期后，每回合附带明显超期压力（我的发量 -4）
    const isOverdueWarning = this.state.metrics.elapsedDays > this.state.metrics.normalDaysMax;
    const overdueStress = isOverdueWarning ? -4 : 0;

    // 装修贷背债 Debuff：每推进一个剧情节点，发量额外 -1 ~ -2
    const loanHairDrain = this.state.hasTriggeredLoan ? -(1 + Math.floor(this.rng() * 2)) : 0;

    // 工长（坏人设）在隐蔽工程阶段偷工减料概率大幅上升
    let foremanSkimpPenalty = 0;
    if (
      this.state.personas?.foreman?.alignment === 'bad' &&
      !isExemptFromAmplifier &&
      this.state.currentStage >= 4 &&
      this.state.currentStage <= 8 &&
      (rawQuality < 0 || rawCost <= 0) &&
      this.rng() < 0.55
    ) {
      foremanSkimpPenalty = -5;
      this.state.foremanLeakCount += 1;
    }

    this.state.metrics.quality = this._clampQuality(this.state.metrics.quality + rawQuality + foremanSkimpPenalty);
    this.state.metrics.sanity = clamp(this.state.metrics.sanity + hairDelta + overdueStress + loanHairDrain, 0, 100);
    this.state.metrics.foremanPatience = clamp(
      this.state.metrics.foremanPatience + (effects.foremanPatience || 0),
      0,
      100
    );
    this.state.metrics.partnerHarmony = clamp(
      this.state.metrics.partnerHarmony + (effects.partnerHarmony || 0),
      0,
      100
    );

    // 2. 暗记风格得分
    if (effects.styleDelta) {
      for (const styleKey of Object.keys(this.state.styleScores)) {
        if (typeof effects.styleDelta[styleKey] === 'number') {
          this.state.styleScores[styleKey] += effects.styleDelta[styleKey];
        }
      }
    }

    // 3. 标签、隐患链登记与互斥组记录
    if (Array.isArray(effects.addTags)) {
      effects.addTags.forEach((t) => this.state.tags.add(t));
      this._registerLatentRisksFromTags(effects.addTags);
    }
    if (Array.isArray(effects.removeTags)) {
      effects.removeTags.forEach((t) => this.state.tags.delete(t));
    }
    if (card.mutexGroup) {
      this.state.usedMutexGroups.add(card.mutexGroup);
    }
    this.state.seenCardsThisRun.add(card.id);

    // 4. 静默解锁避坑图鉴并持久化，仅在达到里程碑时返回成就提示（危机/返工卡不计入66张主图鉴）
    const newlyUnlocked = !card.isCrisis && !card.isRework && !this.unlockedCardIds.has(card.id);
    let unlockedMilestone = null;
    if (newlyUnlocked) {
      this.unlockedCardIds.add(card.id);
      this.storage.set(STORAGE_KEYS.UNLOCKED_CARDS, Array.from(this.unlockedCardIds));
      const totalUnlocked = this.unlockedCardIds.size;
      unlockedMilestone = CODEX_MILESTONES.find((m) => m.count === totalUnlocked) || null;
    }

    // 5. 多元化科普反馈（系统避坑 + 真队友关键拦一手 / 坏人设烟雾弹真科普）
    const npcIntervention = this._generateNpcIntervention(card, option);

    // 6. 记录历史
    const turnRecord = {
      stage: card.stage,
      cardId: card.id,
      cardTitle: card.title,
      optionIndex,
      optionText: option.text,
      cost,
      newlyUnlocked,
    };
    this.state.history.push(turnRecord);

    // 7. 推进牌堆索引
    this.state.stageDeckIndex += 1;
    this._skipIneligibleDeckCards();

    // 8. 多维度失败实时判定（预算超105% / 发量归零 / 耐心归零 / 质量归零 / 默契归零 / 工期耗尽）
    const failureReason = this._checkFailureConditions();
    const bankruptcyTriggered = failureReason === 'bankrupt';

    // 9. 若未触发失败：推进阶段后优先引爆中后期连锁返工事件，其次检查状态危机插队
    if (!failureReason) {
      if (this.state.stageDeckIndex >= this.state.stageDeck.length) {
        this._advanceToNextAvailableStage();
      }
      if (this.state.status === 'playing') {
        const sabotageInjected = this._maybeInjectPersonaSabotageCard();
        if (!sabotageInjected) {
          const reworkInjected = this._maybeInjectReworkCard();
          if (!reworkInjected) {
            this._maybeInjectCrisisCard();
          }
        }
      }
    }

    const partnerCall = this.state.partnerGender === 'female' ? '女朋友' : '男朋友';
    const rawOutcome = option.feedback?.outcomeText || '';
    const outcomeText = typeof rawOutcome === 'string' ? rawOutcome.replace(/\{partnerCall\}/g, partnerCall) : rawOutcome;

    return {
      cardId: card.id,
      newlyUnlocked,
      unlockedMilestone,
      costDelta: cost,
      daysConsumed,
      effectsApplied: { ...effects, cost, delayDays: extraDelay, hair: hairDelta + overdueStress + loanHairDrain, daysConsumed },
      feedback: {
        outcomeText,
        proSummary: option.feedback?.proSummary || card.proGuide?.summary || '',
        proChecklist: card.proGuide?.checklist || [],
        npcIntervention,
      },
      failureReason,
      bankruptcyTriggered,
      state: this.getPublicState(),
    };
  }

  /**
   * 六维度失败实时检测 + 两段式“自动装修贷 -> 询问老夫妻赞助 -> 二次超支即真破产”状态机
   */
  _checkFailureConditions() {
    if (!this.state) return null;

    // 1. 预算超支：首次超支自动触发装修贷（不结束游戏），二次超支直接资金链断裂暴毙（无免死金牌）
    if (this.state.spent > this.getBankruptcyLine()) {
      if (!this.state.hasTriggeredLoan) {
        this.state.hasTriggeredLoan = true;
        this.state.eligibleForPureProvinceRank = false;
        const roundedCap = Math.ceil(this.state.spent / 10000) * 10000;
        this.state.budgetCap = Math.max(this.state.budgetCap, roundedCap);
        this.state.metrics.elapsedDays += 5;
        this.state.metrics.delayDays += 5;
        if (!this.state.reviveStamps.includes('背负装修贷')) {
          this.state.reviveStamps.push('背负装修贷');
        }
        this.state.status = 'pending_sponsor';
        this.state.pendingSponsorOffer = {
          roundedBudgetCap: this.state.budgetCap,
          sponsorAmount: this.config.sponsorAmount || 25000,
          spent: this.state.spent,
        };
        return 'loan_triggered';
      }

      // 已经触发过装修贷后，再次突破最终 budgetCap -> 立即烂尾停工坏结局
      this.state.status = 'failed';
      this.state.failureReason = 'bankrupt';
      this.state.pendingFailureReason = null;
      this.state.ending = this.calculateEnding();
      return 'bankrupt';
    }

    // 2. 其余维度实时失败检测
    let reason = null;
    if (this.state.metrics.sanity <= 0) reason = 'hair_zero';
    else if (this.state.metrics.foremanPatience <= 0) reason = 'patience_zero';
    else if (this.state.metrics.quality <= 0) reason = 'quality_zero';
    else if (this.state.metrics.partnerHarmony <= 0) reason = 'harmony_zero';
    else if (this.state.metrics.elapsedDays > this.state.metrics.maxAllowedDays) reason = 'time_zero';

    if (!reason) return null;

    if (!this.state.revivedOnce) {
      this.state.status = 'pending_revive';
      this.state.pendingFailureReason = reason;
    } else {
      this.state.status = 'failed';
      this.state.failureReason = reason;
      this.state.ending = this.calculateEnding();
    }
    return reason;
  }

  /**
   * 处理自动装修贷后的“老夫妻 ¥25,000 急救赞助”二选一确认，并回到当前关卡继续游玩
   */
  resolveSponsorOffer(accept = false) {
    if (!this.state || this.state.status !== 'pending_sponsor') {
      return { ok: false, reason: '当前没有待处理的老夫妻赞助询问' };
    }

    const offer = this.state.pendingSponsorOffer || {
      roundedBudgetCap: this.state.budgetCap,
      sponsorAmount: this.config.sponsorAmount || 25000,
    };

    if (accept) {
      this.state.budgetCap += offer.sponsorAmount;
      this.state.hasUsedSponsor = true;
      this.state.sponsoredByElderlyCouple = true;
      if (!this.state.reviveStamps.includes('含老夫妻急救赞助')) {
        this.state.reviveStamps.push('含老夫妻急救赞助');
      }
    }

    this.state.pendingSponsorOffer = null;

    // 复核其它维度（例如 +5 天贷款工期是否触发超期红线）
    const otherFailure = this._checkFailureConditions();
    if (!otherFailure) {
      if (this.state.activeBoss) {
        this.state.status = 'BOSS_STAGE';
      } else {
        this.state.status = 'playing';
        if (this.state.stageDeckIndex >= this.state.stageDeck.length) {
          this._advanceToNextAvailableStage();
        }
      }
    }

    return {
      ok: true,
      accepted: Boolean(accept),
      newBudgetCap: this.state.budgetCap,
      failureReason: otherFailure,
      state: this.getPublicState(),
    };
  }

  /**
   * 生成多元科普互动：真队友关键拦一手 + 坏人设无害烟雾弹真科普
   */
  _generateNpcIntervention(card, option) {
    const effects = option.effects || {};
    const isPitfallChoice = (effects.quality || 0) <= -6 || (effects.cost || 0) >= 6000 || (effects.delayDays || 0) >= 5;

    const goodPersona = Object.values(this.state.personas).find((p) => p.alignment === 'good');
    const badPersonas = Object.values(this.state.personas).filter((p) => p.alignment === 'bad');

    // 情况 A：踩了明显暗坑时，真队友有 65% 概率“关键拦一手”并给出轻微止损
    if (isPitfallChoice && goodPersona && this.rng() < 0.65) {
      const tipText =
        card.goodAllyTip ||
        `先别急着拍板！${card.proGuide?.summary || '这事儿最好白纸黑字写清验收标准再动工。'}`;
      // 真队友拦一手给予小幅止损（不向前端暴露阵营类型，保留推理博弈乐趣）
      this.state.metrics.quality = clamp(this.state.metrics.quality + 3, 0, 100);
      this.state.metrics.sanity = clamp(this.state.metrics.sanity + 2, 0, 100);
      return {
        speakerRole: goodPersona.role,
        speakerName: goodPersona.roleName,
        text: tipText,
      };
    }

    // 情况 B：坏人设以 28% 概率抛出“无害烟雾弹真科普”，防止玩家凭科普反推真队友
    if (badPersonas.length > 0 && this.rng() < 0.28) {
      const actor = badPersonas[Math.floor(this.rng() * badPersonas.length)];
      const tips = SMOKESCREEN_TRUE_TIPS[actor.role] || [];
      if (tips.length > 0) {
        const text = tips[Math.floor(this.rng() * tips.length)];
        return {
          speakerRole: actor.role,
          speakerName: actor.roleName,
          text,
        };
      }
    }

    return null;
  }

  /**
   * 跨局防重复抽选：优先从该节点小游戏池中选择最近 1~2 局未出现过的玩法
   */
  _pickAntiRepeatBossGame(bossId, forceMinigameId = null) {
    const pool = BOSS_MINIGAME_POOLS[bossId];
    if (!pool) return null;
    if (forceMinigameId) {
      return pool.games.find((g) => g.id === forceMinigameId) || pool.games[0];
    }

    const recentMap = this.storage.get(STORAGE_KEYS.RECENT_BOSS_GAMES, {});
    const recentList = Array.isArray(recentMap[bossId]) ? recentMap[bossId] : [];
    const maxAvoid = Math.max(1, pool.games.length - 1);
    const avoidSet = new Set(recentList.slice(-maxAvoid));

    const freshCandidates = pool.games.filter((g) => !avoidSet.has(g.id));
    const candidates = freshCandidates.length > 0 ? freshCandidates : pool.games;
    return candidates[Math.floor(this.rng() * candidates.length)];
  }

  _recordRecentBossGame(bossId, minigameId) {
    const recentMap = this.storage.get(STORAGE_KEYS.RECENT_BOSS_GAMES, {});
    const list = Array.isArray(recentMap[bossId]) ? recentMap[bossId] : [];
    const updated = [...list.filter((id) => id !== minigameId), minigameId].slice(-3);
    recentMap[bossId] = updated;
    this.storage.set(STORAGE_KEYS.RECENT_BOSS_GAMES, recentMap);
  }

  /**
   * 动态难度引擎：根据前置施工选择、隐患累积与顶部四维状态生成阶段 Boss 配置（含防重复微玩法抽选）
   * @param {string|number} bossIdOrStage - 'boss_plumbing' | 'boss_hardfinish' | 'boss_delivery' 或阶段号 5 | 8 | 10
   * @param {string|null} forceMinigameId - 可选，测试或指定特定微玩法
   */
  generateBossConfig(bossIdOrStage, forceMinigameId = null) {
    const bossId = typeof bossIdOrStage === 'number' ? STAGE_TO_BOSS_ID[bossIdOrStage] : bossIdOrStage;
    const pool = BOSS_MINIGAME_POOLS[bossId];
    if (!pool || !this.state) return null;

    const chosenGame = this._pickAntiRepeatBossGame(bossId, forceMinigameId);
    const m = this.state.metrics;

    // 1. 前置选择与 latentRisks 决定雷点数量与干扰项迷惑度
    let pitfallHits = 0;
    pool.pitfallTags.forEach((t) => {
      if (this.state.tags.has(t)) pitfallHits += 1;
    });
    const activeRisk = pool.relatedRiskId ? this.state.latentRisks[pool.relatedRiskId] : null;
    if (activeRisk && !activeRisk.resolved) {
      pitfallHits += activeRisk.severity;
    }

    let upgradePrepHits = 0;
    pool.helpfulUpgrades.forEach((u) => {
      if (this.state.purchasedUpgradeIds.has(u)) upgradePrepHits += 1;
    });
    let tagPrepHits = 0;
    pool.helpfulTags.forEach((t) => {
      if (this.state.tags.has(t)) tagPrepHits += 1;
    });

    const hazardCount = clamp(
      3 + Math.min(2, pitfallHits) - Math.min(2, Math.floor((upgradePrepHits + tagPrepHits) / 2)),
      2,
      4
    );

    // 2. 顶部四维状态栏赋予友好合理的 Buff / Debuff（保持小游戏易上手，不刻意刁难操作）
    const isBillAudit = chosenGame.type === 'bill_audit';
    const isDeliveryTest = chosenGame.type === 'hardware_inspect';
    const timeLimitSec = isBillAudit ? null : m.sanity >= 75 ? 32 : m.sanity >= 50 ? 28 : 22;
    const maxMistakes = m.sanity >= 50 ? 3 : 2;
    const finalHazards = isBillAudit ? 3 : isDeliveryTest ? 4 : hazardCount;
    const mistakeHairPenalty = m.sanity < 50 ? 4 : 2;
    const foremanResistant = m.foremanPatience < 50;
    const qualityRiskMultiplier = m.quality < 55 ? 1.35 : 1.0;
    const upgradeHints = Math.min(2, upgradePrepHits);
    const partnerHint = m.partnerHarmony >= 75 ? 1 : 0;
    const hintsAvailable = Math.max(1, upgradeHints + partnerHint);

    const modifiers = [];
    if (pitfallHits > 0 && !isBillAudit && !isDeliveryTest) {
      modifiers.push({ type: 'debuff', text: `前期埋雷：隐患增至 ${finalHazards} 处` });
    } else if (upgradePrepHits + tagPrepHits >= 2 && !isBillAudit && !isDeliveryTest) {
      modifiers.push({ type: 'buff', text: `前期扎实：隐患降至 ${finalHazards} 处` });
    }
    modifiers.push({
      type: m.sanity >= 50 ? 'buff' : 'neutral',
      text: isBillAudit
        ? `不限时精核 · 容错 ${maxMistakes} 次`
        : `限时 ${timeLimitSec}s · 容错 ${maxMistakes} 次`,
    });
    if (foremanResistant) {
      modifiers.push({ type: 'debuff', text: '工长耐心偏低：整改衔接耗时增加' });
    } else if (m.foremanPatience >= 75) {
      modifiers.push({ type: 'buff', text: '工长干劲足：当场顺畅免费整改' });
    }
    if (partnerHint > 0) {
      modifiers.push({ type: 'buff', text: '对象默契高：“帮忙盯梢”排雷提示 +1' });
    }
    if (upgradeHints > 0) {
      modifiers.push({ type: 'buff', text: `提前准备增项：排雷提示 +${upgradeHints}` });
    }

    return {
      bossId,
      id: chosenGame.id,
      minigameId: chosenGame.id,
      minigameType: chosenGame.type,
      stage: pool.stage,
      title: chosenGame.title,
      subtitle: chosenGame.subtitle,
      relatedRiskId: pool.relatedRiskId,
      pitfallHits,
      noTimer: isBillAudit,
      timeLimitSec,
      maxMistakes,
      doubleMistakePenalty: false,
      mistakeHairPenalty,
      foremanResistant,
      qualityRiskMultiplier,
      hintsAvailable,
      totalHazards: finalHazards,
      modifiers,
      playerLedger: isBillAudit
        ? {
            areaSqm: 90,
            tags: Array.from(this.state.tags),
            purchasedUpgradeIds: Array.from(this.state.purchasedUpgradeIds),
            completedBossStages: Array.from(this.state.completedBossStages),
          }
        : null,
    };
  }

  /**
   * 结算阶段 Boss 突击验收结果，回流预算、工期、四维状态与后续隐患链
   */
  resolveBossChallenge({ foundCount = 0, totalHazards = 3, mistakes = 0, timedOut = false } = {}) {
    if (!this.state || this.state.status !== 'BOSS_STAGE' || !this.state.activeBoss) {
      return { ok: false, reason: '当前不在 BOSS_STAGE 阶段' };
    }

    const boss = this.state.activeBoss;
    const missed = Math.max(0, totalHazards - foundCount);
    const perfect = missed === 0 && !timedOut && mistakes < boss.maxMistakes;

    const eff = {
      cost: 0,
      delayDays: 0,
      quality: 0,
      sanity: 0,
      foremanPatience: 0,
      partnerHarmony: 0,
    };

    // 若工长耐心低，每指出一处隐患会额外引发抵触（微扣耐心、略拖整改工期）
    const resistPatience = boss.foremanResistant ? -Math.min(8, foundCount * 2) : 0;
    const resistDelay = boss.foremanResistant && foundCount > 0 ? Math.min(3, Math.ceil(foundCount / 2)) : 0;

    let summary = '';
    if (perfect) {
      eff.quality = 6;
      eff.sanity = 4 - mistakes * boss.mistakeHairPenalty;
      eff.partnerHarmony = 4;
      eff.foremanPatience = (mistakes === 0 ? 3 : -2) + resistPatience;
      eff.delayDays = resistDelay;
      summary = boss.foremanResistant
        ? `成功揪出全部 ${totalHazards} 处隐患！但工长情绪抵触磨蹭了 ${resistDelay} 天才改完，好在没花冤枉钱并拆除了后续暗雷。`
        : `火眼金睛！当场揪出全部 ${totalHazards} 处隐患并顺畅免费整改到位，彻底拆除了后续返工暗雷！`;
      if (boss.relatedRiskId && this.state.latentRisks[boss.relatedRiskId]) {
        this.state.latentRisks[boss.relatedRiskId].resolved = true;
      }
    } else {
      // 小游戏失败不卡死流程：直接扣除返工预算 -¥8,000 + 延误工期 +7 天 + 发量 -15 后强制过关（留下工程瑕疵记录）
      this.state.bossFailCount += 1;
      this.state.foremanLeakCount += 1;
      this.state.qualityCapped = true;

      eff.cost = 8000;
      eff.delayDays = 7;
      eff.quality = -10;
      eff.sanity = -15;
      eff.foremanPatience = -(mistakes * 2) + resistPatience;
      eff.partnerHarmony = -5;
      summary = `验收未通过（留下工程瑕疵记录）！直接扣除返工预算 ¥8,000、延误工期 +7 天、发量 -15，且工程质量永久降档，继续推进后续工期。`;
    }

    this.state.spent += eff.cost;
    this.state.metrics.elapsedDays += Math.max(0, eff.delayDays);
    if (eff.delayDays > 0) this.state.metrics.delayDays += eff.delayDays;
    this.state.metrics.quality = this._clampQuality(this.state.metrics.quality + eff.quality);
    this.state.metrics.sanity = clamp(this.state.metrics.sanity + eff.sanity, 0, 100);
    this.state.metrics.foremanPatience = clamp(this.state.metrics.foremanPatience + eff.foremanPatience, 0, 100);
    this.state.metrics.partnerHarmony = clamp(this.state.metrics.partnerHarmony + eff.partnerHarmony, 0, 100);

    this.state.completedBossStages.add(boss.stage);
    this._recordRecentBossGame(boss.bossId, boss.minigameId);
    this.state.activeBoss = null;

    const failureReason = this._checkFailureConditions();
    if (!failureReason) {
      this.state.status = 'playing';
      this._advanceToNextAvailableStage();
      if (this.state.status === 'playing') {
        const sabotageInjected = this._maybeInjectPersonaSabotageCard();
        if (!sabotageInjected) {
          const reworkInjected = this._maybeInjectReworkCard();
          if (!reworkInjected) this._maybeInjectCrisisCard();
        }
      }
    }

    return {
      ok: true,
      perfect,
      needsReworkRetry: false,
      missed,
      summary,
      effectsApplied: { ...eff, hair: eff.sanity, daysConsumed: eff.delayDays },
      failureReason,
      state: this.getPublicState(),
    };
  }

  /**
   * 推进到下一个有牌可抽的阶段；关键节点（阶段 5、8、10 结束）拦截切入 BOSS_STAGE
   */
  _advanceToNextAvailableStage() {
    const finishedStage = this.state.currentStage;
    const bossId = STAGE_TO_BOSS_ID[finishedStage];
    if (bossId && !this.state.completedBossStages.has(finishedStage)) {
      const boss = this.generateBossConfig(bossId);
      if (boss) {
        this.state.status = 'BOSS_STAGE';
        this.state.activeBoss = boss;
        return;
      }
    }

    // 若工长或设计师为【坏人设】，每个施工阶段结束额外产生被动拖延（坏工长已新增主动危机卡，故被动拖延下调为 +2~+4 天）；若背负装修贷，额外 +2 天
    if (finishedStage >= 2 && finishedStage <= 10) {
      const foremanBad = this.state.personas?.foreman?.alignment === 'bad';
      const designerBad = this.state.personas?.designer?.alignment === 'bad';
      let extraStageDelay = 0;
      if (foremanBad && designerBad) {
        extraStageDelay += 4;
      } else if (foremanBad) {
        extraStageDelay += 2 + Math.floor(this.rng() * 3); // +2~+4 天
      } else if (designerBad) {
        extraStageDelay += 3 + Math.floor(this.rng() * 2); // +3~+4 天
      }
      if (this.state.hasTriggeredLoan) {
        extraStageDelay += 2;
      }
      if (extraStageDelay > 0) {
        this.state.metrics.elapsedDays += extraStageDelay;
        this.state.metrics.delayDays += extraStageDelay;
        if (this._checkFailureConditions()) {
          return;
        }
      }
    }

    let nextStage = this.state.currentStage + 1;
    while (nextStage <= this.config.maxStage) {
      const hasCardsInStage = this.allEvents.some((c) => c.stage === nextStage);
      if (!hasCardsInStage) {
        // 如果当前配置仅加载到阶段 3（如 Step 1 阶段），停止并标为阶段性完成或直接进入下一存在阶段
        break;
      }
      this._prepareStage(nextStage);
      if (this.state.stageDeck.length > 0) {
        return;
      }
      nextStage += 1;
    }

    // 所有已配置阶段结束 -> 进入结算
    this.state.status = 'finished';
    this.state.ending = this.calculateEnding();
  }

  /**
   * 人情走动（整局限 3 次，不扣预算，按当前所处阶段动态触发对应人情动作与收益）
   */
  comfortSite() {
    if (!this.state || this.state.status !== 'playing') {
      return { ok: false, reason: '当前状态无法进行人情走动' };
    }
    if (this.state.comfortRemaining <= 0) {
      return { ok: false, reason: '本局 3 次人情走动机会已用完' };
    }

    const stage = this.state.currentStage;
    const pool =
      stage <= 2
        ? SOCIAL_GESTURE_POOLS.preKickoff
        : stage <= 9
        ? SOCIAL_GESTURE_POOLS.construction
        : SOCIAL_GESTURE_POOLS.finishing;

    const action = pool[Math.floor(this.rng() * pool.length)];
    const eff = { ...(action.effects || {}) };

    this.state.comfortRemaining -= 1;
    if (eff.foremanPatience) {
      this.state.metrics.foremanPatience = clamp(
        this.state.metrics.foremanPatience + eff.foremanPatience,
        0,
        100
      );
    }
    if (eff.quality) {
      this.state.metrics.quality = this._clampQuality(this.state.metrics.quality + eff.quality);
    }
    if (eff.sanity) {
      this.state.metrics.sanity = clamp(this.state.metrics.sanity + eff.sanity, 0, 100);
    }
    if (eff.partnerHarmony) {
      this.state.metrics.partnerHarmony = clamp(
        this.state.metrics.partnerHarmony + eff.partnerHarmony,
        0,
        100
      );
    }

    return {
      ok: true,
      cost: 0,
      narrative: action.text,
      effects: eff,
      comfortRemaining: this.state.comfortRemaining,
      state: this.getPublicState(),
    };
  }

  /**
   * 看广告触发对应维度的专属玩梗复活（每局一次）
   */
  triggerRevive() {
    if (!this.state) return { ok: false, reason: '游戏尚未开始' };
    if (this.state.revivedOnce) return { ok: false, reason: '本局专属复活机会已用完' };

    const reason = this.state.pendingFailureReason || 'bankrupt';
    const meta = FAILURE_META[reason] || FAILURE_META.bankrupt;

    this.state.revivedOnce = true;
    this.state.eligibleForPureProvinceRank = false;
    this.state.reviveStamps.push(meta.stamp);
    this.state.pendingFailureReason = null;

    if (reason === 'bankrupt') {
      this.state.budgetCap += this.config.sponsorAmount;
      this.state.sponsoredByElderlyCouple = true;
      this.state.metrics.sanity = clamp(this.state.metrics.sanity + 15, 0, 100);
    } else if (reason === 'hair_zero') {
      this.state.metrics.sanity = 35;
    } else if (reason === 'patience_zero') {
      this.state.metrics.foremanPatience = 45;
    } else if (reason === 'quality_zero') {
      this.state.metrics.quality = 45;
    } else if (reason === 'harmony_zero') {
      this.state.metrics.partnerHarmony = 45;
    } else if (reason === 'time_zero') {
      this.state.metrics.maxGraceDays += 25;
      this.state.metrics.maxAllowedDays += 25;
    }

    // 复活后再次复核是否已脱离失败线
    const stillFailed = this._checkFailureConditions();
    if (!stillFailed) {
      if (this.state.activeBoss) {
        this.state.status = 'BOSS_STAGE';
      } else {
        this.state.status = 'playing';
        if (this.state.stageDeckIndex >= this.state.stageDeck.length) {
          this._advanceToNextAvailableStage();
        }
      }
    }

    return {
      ok: true,
      reason,
      stamp: meta.stamp,
      newBudgetCap: this.state.budgetCap,
      newBankruptcyLine: this.getBankruptcyLine(),
      eligibleForPureProvinceRank: false,
      state: this.getPublicState(),
    };
  }

  /**
   * 兼容别名：触发“善良的老夫妻赞助”复活
   */
  triggerElderlyCoupleSponsor() {
    if (this.state && !this.state.pendingFailureReason) {
      this.state.pendingFailureReason = 'bankrupt';
    }
    return this.triggerRevive();
  }

  /**
   * 玩家放弃复活，直接进入对应维度的翻车结算
   */
  forfeitToFailure() {
    if (!this.state) return null;
    this.state.failureReason = this.state.pendingFailureReason || 'bankrupt';
    this.state.pendingFailureReason = null;
    this.state.status = 'failed';
    this.state.ending = this.calculateEnding();
    return this.state.ending;
  }

  /**
   * 判定增项是否因跨阶段或关联事件已完成而失效锁定
   */
  _getUpgradeExpiredReason(upgrade) {
    if (!this.state || !upgrade) return null;
    if (typeof upgrade.maxStage === 'number' && this.state.currentStage > upgrade.maxStage) {
      return '已过施工节点，无法补加';
    }
    if (
      Array.isArray(upgrade.obsoleteAfterEvents) &&
      upgrade.obsoleteAfterEvents.some((evId) => this.state.seenCardsThisRun.has(evId))
    ) {
      return '已过该环节，无法补加';
    }
    return null;
  }

  /**
   * 获取当前阶段已解锁的常驻“升级增项”列表（附带 purchased 与 expired 互锁/过期标记）
   */
  getAvailableUpgrades() {
    if (!this.state) return [];
    return this.allUpgrades
      .filter((u) => u.unlockStage <= this.state.currentStage)
      .map((u) => {
        const purchased = this.state.purchasedUpgradeIds.has(u.id);
        const expiredReason = purchased ? null : this._getUpgradeExpiredReason(u);
        return {
          ...u,
          purchased,
          expired: Boolean(expiredReason),
          expiredReason,
        };
      });
  }

  /**
   * 随时购买分批解锁的“升级增项”（严格校验阶段过期与关联事件互锁规则）
   */
  purchaseUpgrade(upgradeId) {
    if (!this.state || this.state.status !== 'playing') {
      return { ok: false, reason: '当前状态不可购买增项' };
    }
    const upgrade = this.allUpgrades.find((u) => u.id === upgradeId);
    if (!upgrade) {
      return { ok: false, reason: '未找到该升级增项' };
    }
    if (upgrade.unlockStage > this.state.currentStage) {
      return { ok: false, reason: `该增项需推进至第 ${upgrade.unlockStage} 阶段解锁` };
    }
    if (this.state.purchasedUpgradeIds.has(upgrade.id)) {
      return { ok: false, reason: '该增项已加装' };
    }
    const expiredReason = this._getUpgradeExpiredReason(upgrade);
    if (expiredReason) {
      return { ok: false, reason: expiredReason };
    }

    this.state.purchasedUpgradeIds.add(upgrade.id);
    const actualUpgCost = Math.round((upgrade.cost || 0) * (this.state.materialCostMultiplier || 1));
    this.state.spent += actualUpgCost;

    const eff = upgrade.effects || {};
    this.state.metrics.quality = this._clampQuality(this.state.metrics.quality + (eff.quality || 0));
    this.state.metrics.sanity = clamp(this.state.metrics.sanity + (eff.sanity || 0), 0, 100);
    this.state.metrics.foremanPatience = clamp(
      this.state.metrics.foremanPatience + (eff.foremanPatience || 0),
      0,
      100
    );
    this.state.metrics.partnerHarmony = clamp(
      this.state.metrics.partnerHarmony + (eff.partnerHarmony || 0),
      0,
      100
    );

    if (eff.styleDelta) {
      for (const k of Object.keys(this.state.styleScores)) {
        if (typeof eff.styleDelta[k] === 'number') {
          this.state.styleScores[k] += eff.styleDelta[k];
        }
      }
    }
    if (Array.isArray(eff.addTags)) {
      eff.addTags.forEach((t) => this.state.tags.add(t));
      // 提前准备类增项生效后，立即跳过牌堆中已被该增项搞定的冗余/折腾事件卡
      this._skipIneligibleDeckCards();
    }

    const failureReason = this._checkFailureConditions();
    const bankruptcyTriggered = failureReason === 'bankrupt';

    if (!failureReason && this.state.stageDeckIndex >= this.state.stageDeck.length) {
      this._advanceToNextAvailableStage();
    }

    return {
      ok: true,
      upgrade,
      failureReason,
      bankruptcyTriggered,
      state: this.getPublicState(),
    };
  }

  /**
   * 结算逻辑：暗记最高分风格 + 预算花销占比映射到 assets/rooms/{style}_{tier}.jpg
   */
  calculateEnding() {
    const scores = this.state.styleScores;
    const styleOrder = ['modern', 'wood', 'cream', 'vintage'];
    let dominantStyle = styleOrder[0];
    let maxScore = -Infinity;
    for (const s of styleOrder) {
      if (scores[s] > maxScore) {
        maxScore = scores[s];
        dominantStyle = s;
      }
    }

    const initialBudget = this.state.initialBudget || this.state.budgetCap;
    const spentRatio = initialBudget > 0 ? this.state.spent / initialBudget : 0;
    const overrunRatio = initialBudget > 0 ? (this.state.spent - initialBudget) / initialBudget : 0;
    const { quality, sanity, foremanPatience, partnerHarmony, elapsedDays, maxAllowedDays } = this.state.metrics;
    const qualityDesc = getStatusDescriptor('quality', quality);
    const isFailed =
      this.state.status === 'failed' ||
      Boolean(this.state.failureReason) ||
      this.state.spent > this.getBankruptcyLine() ||
      sanity <= 0 ||
      foremanPatience <= 0 ||
      quality <= 0 ||
      partnerHarmony <= 0 ||
      elapsedDays > maxAllowedDays;

    // 严格区分终局 4 档评级（触发过装修贷或使用复活道具绝对禁止拿最高档）
    let tier = 'basic';
    let tierLabel = '🩹 勉强凑合级战损房';
    let endingSummary = '';

    if (isFailed || overrunRatio > 0.30 || quality < 45) {
      tier = 'disaster';
      const failMeta = this.state.failureReason ? FAILURE_META[this.state.failureReason] : null;
      tierLabel = failMeta ? failMeta.failTitle : '💀 彻底翻车级噩梦新家';
      endingSummary =
        failMeta?.failSummary ||
        (overrunRatio > 0.30
          ? `预算严重超支 ${(overrunRatio * 100).toFixed(0)}%，钱包被连环增项彻底掏空，住进负债累累的翻车新家！`
          : '隐蔽工程与安装验收连环爆雷，新房质量重度翻车，入住即开始无尽维修噩梦！');
    } else if (
      !this.state.revivedOnce &&
      !this.state.hasTriggeredLoan &&
      this.state.spent <= initialBudget &&
      qualityDesc.label === '严丝合缝' &&
      !this.state.qualityCapped &&
      sanity >= 50
    ) {
      tier = 'masterpiece';
      tierLabel = '🏆 黄金大片级完美交房';
      endingSummary = '零复活道具、零装修贷、严守初始预算、工程质量严丝合缝且保住满头秀发，堪称装修界教科书级铁腕甲方！';
    } else if (
      this.state.revivedOnce ||
      this.state.hasTriggeredLoan ||
      overrunRatio > 0.15 ||
      this.state.qualityCapped ||
      this.state.bossFailCount >= 1 ||
      quality < 60
    ) {
      tier = 'basic';
      tierLabel = '🩹 勉强凑合级战损房';
      endingSummary = this.state.hasTriggeredLoan
        ? '本局超支背上装修贷，终局评级被迫掉档！虽然勉强装完入住，但每月还贷压力山大。'
        : this.state.revivedOnce
        ? '虽然靠复活急救撑到了交房，但一路妥协返工留下一堆战损印记，勉强凑合着住吧！'
        : overrunRatio > 0.15
        ? `预算超支 ${(overrunRatio * 100).toFixed(0)}%，多处返工妥协后总算勉强装完，钱包元气大伤！`
        : '施工验收出现多次返工妥协，工程质量永久降档，住进去后小毛病恐怕少不了。';
    } else {
      tier = 'standard';
      tierLabel = '🏠 温馨实用级顺利入住';
      endingSummary = '整体把控稳健，预算控制在合理区间且无重大隐患，顺利拎包入住温馨实用的新家！';
    }

    const stamps = [...this.state.reviveStamps];
    if (!this.state.revivedOnce && !this.state.hasTriggeredLoan && tier !== 'disaster') {
      stamps.push('纯自力更生通关');
    }
    if (this.state.qualityCapped) {
      stamps.push('含返工质量降档');
    }
    if (this.state.metrics.delayDays === 0 && tier !== 'disaster') {
      stamps.push('零延期铁腕甲方');
    }

    const imagePath =
      tier === 'disaster'
        ? 'assets/rooms/disaster.jpg'
        : tier === 'basic'
        ? 'assets/rooms/basic.jpg'
        : `assets/rooms/${dominantStyle}_${tier}.jpg`;

    const ending = {
      dominantStyle,
      dominantStyleName: STYLES[dominantStyle].name,
      tier,
      tierLabel,
      endingSummary,
      failureReason: this.state.failureReason,
      imagePath,
      fallbackDisasterImage: 'assets/rooms/disaster.jpg',
      spent: this.state.spent,
      budgetCap: this.state.budgetCap,
      initialBudget,
      spentRatio: Number(spentRatio.toFixed(4)),
      metrics: { ...this.state.metrics, hair: this.state.metrics.sanity },
      statusBars: this._buildStatusBars(),
      styleScores: { ...this.state.styleScores },
      stamps,
      sponsoredByElderlyCouple: this.state.sponsoredByElderlyCouple,
      eligibleForPureProvinceRank: this.state.eligibleForPureProvinceRank && tier !== 'disaster',
      revealedPersonas: Object.values(this.state.personas).map((p) => ({ ...p, revealed: true })),
    };

    // 若符合纯自力更生省份排名资格，记录本地省份榜
    if (ending.eligibleForPureProvinceRank) {
      this._recordProvinceRank(ending);
    }

    return ending;
  }

  _recordProvinceRank(ending) {
    const board = this.storage.get(STORAGE_KEYS.PROVINCE_RANK, {});
    const prov = this.state.province || '未知省份';
    if (!Array.isArray(board[prov])) {
      board[prov] = [];
    }
    board[prov].push({
      date: new Date().toISOString(),
      tier: ending.tier,
      quality: ending.metrics.quality,
      spent: ending.spent,
      budgetCap: ending.budgetCap,
      style: ending.dominantStyle,
    });
    board[prov].sort((a, b) => b.quality - a.quality || a.spent - b.spent);
    board[prov] = board[prov].slice(0, 20);
    this.storage.set(STORAGE_KEYS.PROVINCE_RANK, board);
  }

  /**
   * 获取《避坑图鉴》收集进度与已解锁清单
   */
  getCodexSummary() {
    const totalCount = this.allEvents.length;
    const unlockedList = this.allEvents
      .filter((c) => this.unlockedCardIds.has(c.id))
      .map((c) => ({
        id: c.id,
        stage: c.stage,
        title: c.title,
        proGuide: c.proGuide,
      }));

    return {
      unlockedCount: unlockedList.length,
      totalLoadedCount: totalCount,
      targetFullCount: 66,
      progressRatio: totalCount > 0 ? Number((unlockedList.length / totalCount).toFixed(4)) : 0,
      unlockedCards: unlockedList,
      disclaimer: DISCLAIMER_TEXT,
    };
  }

  _buildStatusBars() {
    const m = this.state.metrics;
    return {
      hair: { percent: m.sanity, ...getStatusDescriptor('hair', m.sanity) },
      quality: { percent: m.quality, ...getStatusDescriptor('quality', m.quality) },
      foremanPatience: {
        percent: m.foremanPatience,
        ...getStatusDescriptor('foremanPatience', m.foremanPatience),
      },
      partnerHarmony: {
        percent: m.partnerHarmony,
        ...getStatusDescriptor('partnerHarmony', m.partnerHarmony),
      },
    };
  }

  /**
   * 返回给 UI 层的安全状态快照（局内彻底隐藏 3 坏 1 好真实底牌，仅在结算 ending.revealedPersonas 揭晓）
   */
  getPublicState() {
    if (!this.state) return null;
    const stageObj = STAGES.find((s) => s.id === this.state.currentStage) || STAGES[0];
    return {
      status: this.state.status,
      pendingFailureReason: this.state.pendingFailureReason,
      pendingFailureMeta: this.state.pendingFailureReason
        ? FAILURE_META[this.state.pendingFailureReason]
        : null,
      playerGender: this.state.playerGender,
      partnerGender: this.state.partnerGender,
      province: this.state.province,
      currentStage: this.state.currentStage,
      currentStageName: stageObj.name,
      spent: this.state.spent,
      budgetCap: this.state.budgetCap,
      bankruptcyLine: this.getBankruptcyLine(),
      remainingBeforeCap: this.state.budgetCap - this.state.spent,
      remainingBeforeBankruptcy: this.getBankruptcyLine() - this.state.spent,
      spentRatio: Number((this.state.spent / this.state.budgetCap).toFixed(4)),
      sponsoredByElderlyCouple: this.state.sponsoredByElderlyCouple,
      hasTriggeredLoan: this.state.hasTriggeredLoan,
      hasUsedSponsor: this.state.hasUsedSponsor,
      pendingSponsorOffer: this.state.pendingSponsorOffer,
      revivedOnce: this.state.revivedOnce,
      eligibleForPureProvinceRank: this.state.eligibleForPureProvinceRank,
      comfortRemaining: this.state.comfortRemaining,
      metrics: { ...this.state.metrics, hair: this.state.metrics.sanity },
      statusBars: this._buildStatusBars(),
      tags: Array.from(this.state.tags),
      purchasedUpgradeIds: Array.from(this.state.purchasedUpgradeIds),
      activeBoss: this.state.activeBoss,
      currentCard: this.getCurrentCard(),
      ending: this.state.ending,
    };
  }
}

export default GameEngine;
