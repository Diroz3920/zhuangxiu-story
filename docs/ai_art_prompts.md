# 《装修避坑模拟器》AI 绘图 Prompt 清单（12 张主效果图 + 翻车图 + NPC 立绘）

> 适用工具：Midjourney v6 / Flux / Stable Diffusion XL / 即梦 / 可灵等主流文生图模型。  
> **核心尺幅铁律**：本关设定为 **90平 中国普通刚需高层住宅**（层高 2.7m，客餐厅一体配阳台落地窗），所有效果图 Prompt 已严格锁死中小户型真实比例，避免生成失真的 300㎡ 挑高豪宅。

---

## 一、 12 张主效果图 Prompt（对应 `assets/rooms/{style}_{tier}.jpg`）

建议统一参数：`--ar 16:9 --stylize 150 --v 6.1`（或 4:3 适配战报卡片），生成后保存为 `.jpg` 放入 `assets/rooms/` 目录即可自动在 Demo UI 战报页显示。

### 1. 现代极简（`modern`）

- **`assets/rooms/modern_masterpiece.jpg`（现代极简 · 黄金大片级）**
  - **Prompt**：`Architectural interior photography of a realistic 90sqm Chinese modern minimalist apartment living room, open balcony merged into living room, sleek double-eyelid gypsum ceiling with warm 3500K hidden LED strip, large matte light gray porcelain floor tiles seamless layout, clean white walls, sleek dark gray modular fabric sofa, minimalist black-and-white abstract framed art, sheer white curtains, natural afternoon sunlight, Architectural Digest China style, ultra crisp, photorealistic, 8k --ar 16:9 --v 6.1`
- **`assets/rooms/modern_standard.jpg`（现代极简 · 实用刚需级）**
  - **Prompt**：`Realistic interior photo of a cozy 90sqm Chinese practical modern minimalist living room, standard 2.7m ceiling height, simple plaster molding ceiling with flush LED ceiling lamp, 800x800 light gray glossy tiles, clean white walls, practical light gray fabric sofa, simple TV console, tidy everyday Chinese apartment vibe, natural daylight, photorealistic --ar 16:9 --v 6.1`
- **`assets/rooms/modern_basic.jpg`（现代极简 · 精打细算简装级）**
  - **Prompt**：`Realistic interior photo of a budget-friendly 90sqm Chinese simple apartment living room, plain white walls, no ceiling drop, basic flush round LED light, standard beige tiles, compact affordable fabric sofa, minimal decoration, clean and tidy rental-grade fresh renovation look, bright natural window light, photorealistic --ar 16:9 --v 6.1`

### 2. 温馨原木（`wood`）

- **`assets/rooms/wood_masterpiece.jpg`（温馨原木 · 黄金大片级）**
  - **Prompt**：`Architectural interior photography of a realistic 90sqm Chinese Japanese-inspired warm natural wood apartment living room, light oak wood flooring, unified natural oak built-in sideboard and wall shelf with lush green fiddle-leaf fig plant, warm off-white walls, cozy oatmeal linen sofa, soft 3500K warm lighting, sheer linen curtains, golden hour sunlight streaming through balcony window, serene magazine quality, photorealistic, 8k --ar 16:9 --v 6.1`
- **`assets/rooms/wood_standard.jpg`（温馨原木 · 实用刚需级）**
  - **Prompt**：`Realistic interior photo of a cozy 90sqm Chinese warm wood style apartment living room, standard 2.7m ceiling, light wood laminate flooring, white walls, simple oak wood TV stand and coffee table, comfortable beige cotton sofa, warm ceiling lamp, everyday tidy home atmosphere, soft natural light, photorealistic --ar 16:9 --v 6.1`
- **`assets/rooms/wood_basic.jpg`（温馨原木 · 精打细算简装级）**
  - **Prompt**：`Realistic interior photo of a budget-friendly 90sqm Chinese simple wood-tone apartment living room, plain white walls, basic light wood-grain vinyl or laminate floor, compact affordable wooden table and simple beige fabric sofa, minimal decor, clean bright daylight, practical everyday look, photorealistic --ar 16:9 --v 6.1`

### 3. 法式奶油（`cream`）

- **`assets/rooms/cream_masterpiece.jpg`（法式奶油 · 黄金大片级）**
  - **Prompt**：`Architectural interior photography of a realistic 90sqm Chinese French cream style apartment living room, soft milky beige matte walls, subtle arched hallway doorway, delicate plaster ceiling molding with warm 3000K hidden light strips, soft matte cream floor tiles, plush curved cream bouclé sofa, textured white plaster wall art, dreamy sheer white curtains, soft diffused sunlight, Xiaohongshu viral aesthetic, photorealistic, 8k --ar 16:9 --v 6.1`
- **`assets/rooms/cream_standard.jpg`（法式奶油 · 实用刚需级）**
  - **Prompt**：`Realistic interior photo of a cozy 90sqm Chinese soft cream style apartment living room, warm milky white walls, simple plaster ceiling edge, light beige matte tiles, soft beige fabric sofa, round white coffee table, warm ambient lighting, pleasant everyday home vibe, photorealistic --ar 16:9 --v 6.1`
- **`assets/rooms/cream_basic.jpg`（法式奶油 · 精打细算简装级）**
  - **Prompt**：`Realistic interior photo of a budget-friendly 90sqm Chinese light cream apartment living room, warm white painted walls, no complex molding, simple beige floor tiles, affordable off-white compact sofa, basic warm ceiling light, minimal soft furnishings, clean daylight, photorealistic --ar 16:9 --v 6.1`

### 4. 复古中古（`vintage`）

- **`assets/rooms/vintage_masterpiece.jpg`（复古中古 · 黄金大片级）**
  - **Prompt**：`Architectural interior photography of a realistic 90sqm Chinese mid-century modern vintage apartment living room, warm white walls paired with rich dark walnut wood accents, cognac brown genuine leather sofa, herringbone warm wood flooring, brass floor lamp with 3000K amber glow, framed vintage film posters and vinyl records, lush monstera plant, cinematic warm afternoon light, photorealistic, 8k --ar 16:9 --v 6.1`
- **`assets/rooms/vintage_standard.jpg`（复古中古 · 实用刚需级）**
  - **Prompt**：`Realistic interior photo of a cozy 90sqm Chinese practical vintage style apartment living room, off-white walls, dark walnut TV cabinet and coffee table, warm brown fabric sofa, retro brass pendant lamp, wood-grain floor tiles, inviting everyday home atmosphere, photorealistic --ar 16:9 --v 6.1`
- **`assets/rooms/vintage_basic.jpg`（复古中古 · 精打细算简装级）**
  - **Prompt**：`Realistic interior photo of a budget-friendly 90sqm Chinese simple retro apartment living room, plain white walls, affordable dark brown wood-look furniture, basic brown sofa, warm bulb simple lamp, minimal decor, tidy practical look, natural daylight, photorealistic --ar 16:9 --v 6.1`

### 5. 翻车结局通用图（`assets/rooms/disaster.jpg`）

- **`assets/rooms/disaster.jpg`（装修翻车级）**
  - **Prompt**：`Humorous realistic interior photo of a botched Chinese apartment renovation, mismatched harsh cold white and garish yellow lighting, crooked wall paint with visible cracks, exposed tangled wires, awkward gap between wardrobe and wall, tacky outdated floral tiles clashing with neon LED strip, chaotic unfinished renovation disaster comedy vibe, realistic smartphone photo style --ar 16:9 --v 6.1`

---

## 二、 NPC 角色立绘 Prompt（对应 `assets/npcs/*.png`）

统一画风：**现代轻国潮/都市漫画半身立绘**，线条利落、表情生动、纯白背景方便抠图，建议 `--ar 3:4 --v 6.1`。

- **`assets/npcs/foreman.png`（工长）**
  - `Modern Chinese urban comic style character portrait of a middle-aged renovation foreman in his 40s, wearing a neat navy polo shirt with a yellow tape measure clipped to his waist and holding a rolled blueprint, friendly yet slightly sly expression, clean cel-shading, vibrant flat colors, isolated on pure white background --ar 3:4 --v 6.1`
- **`assets/npcs/designer.png`（设计师）**
  - `Modern Chinese urban comic style character portrait of a stylish young interior designer in late 20s, wearing sleek black turtleneck and round glasses, holding a tablet with 3D room renderings and color swatches, confident charming smile, clean cel-shading, isolated on pure white background --ar 3:4 --v 6.1`
- **`assets/npcs/partner_female.png`（女朋友）**
  - `Modern Chinese urban comic style character portrait of a lively young Chinese woman in her 20s, casual beige knit cardigan, holding a smartphone showing home decor inspiration photos, expressive cute smile, clean cel-shading, isolated on pure white background --ar 3:4 --v 6.1`
- **`assets/npcs/partner_male.png`（男朋友）**
  - `Modern Chinese urban comic style character portrait of a friendly young Chinese man in his 20s, casual hoodie and jeans, holding a smartphone and a coffee cup, earnest slightly puzzled expression, clean cel-shading, isolated on pure white background --ar 3:4 --v 6.1`
- **`assets/npcs/elderly_couple.png`（善良的老夫妻 · 赞助复活彩蛋）**
  - `Modern Chinese urban comic style character portrait of a kind, warm-hearted retired Chinese elderly couple in their 60s smiling warmly together, grandmother holding a red envelope and grandfather holding a basket of fruit, cozy heartwarming atmosphere, clean cel-shading, isolated on pure white background --ar 4:3 --v 6.1`
