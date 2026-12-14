# 《装修避坑模拟器》（第一关：90平 刚需 · 11 万预算）

一款面向普通装修小白的微信小游戏 / H5 模拟决策与避坑图鉴游戏。玩家扮演 90平 刚需房甲方，手握 11 万元初始预算，经历 11 个真实装修阶段，在工长、设计师、对象（3 坏 1 好隐藏人设）的围堵与协助下完成装修并解锁 66 张《避坑图鉴》与 12 张风格效果图。

## 目录结构

```text
G:\Projects\jiafang-qiushengji\
├── README.md                    # 项目架构、玩法铁律与联调说明
├── index.html                   # 浏览器/竖屏联调 Demo 入口
├── game.json                    # 微信小游戏竖屏配置
├── config/
│   ├── upgrades.json            # 底部常驻“升级增项”分批解锁配置（15项）
│   └── events_lv1.json          # 第一关完整 66 张事件卡池（阶段 1~11）
├── docs/
│   └── ai_art_prompts.md        # 12 张主效果图 + 翻车图 + NPC 立绘 AI Prompt 清单
├── src/
│   ├── core/
│   │   └── GameEngine.js        # 跨端存储、分池抽卡、3坏1好人设、预算与风格结算核心引擎
│   └── ui/
│       ├── demo.css             # 竖屏小游戏 Demo 样式
│       └── demo.js              # Demo UI 交互与联调控制器
└── assets/
    ├── rooms/                   # 12 张主效果图 {style}_{tier}.jpg 及翻车图
    └── npcs/                    # 工长、设计师、对象与老夫妻立绘资源
```

## 本地联调方式

因浏览器安全策略限制 `fetch()` 读取本地 `file://` JSON，请在项目目录启动任意静态 HTTP 服务即可直接试玩：

```powershell
Set-Location "G:\Projects\jiafang-qiushengji"
npx serve -l 8080 .
# 或使用 Python：python -m http.server 8080
```

浏览器打开 `http://localhost:8080/` 即可体验完整 11 阶段、66 张图鉴、3 坏 1 好查底细、工地慰问、随时分批增项、老夫妻赞助复活与战报结算流程。

## 开发进度

- **Step 1（已完成）**：项目目录结构、`src/core/GameEngine.js`、`config/upgrades.json`、`config/events_lv1.json`（阶段 1～3，共 18 张卡）。
- **Step 2（已完成）**：补全 `config/events_lv1.json` 阶段 4～7（24 张卡，累计 42 张）。
- **Step 3（已完成）**：补全 `config/events_lv1.json` 阶段 8～11（24 张卡，凑足 66 张），搭建可联调 Demo UI，并输出 12 张效果图与 NPC 立绘 AI 绘图 Prompt 清单。

## 免责声明

游戏内所有避坑科普与验收清单均基于常见家装行业实践整理，仅供参考。因各地施工规范、气候条件、物业规定及人工材料行情存在差异，实际装修请以当地现行国家/地方标准、专业验收人员现场评估及正式书面合同为准。
