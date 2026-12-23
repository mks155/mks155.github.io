// Panda SVG Bench — 产物登记表
// ---------------------------------------------------------------------------
// 新增一个产物的标准流程：
//   1) 文件原样放进 artifacts/（保持模型生成的原始文件名与内容，一个字节都不要改）
//   2) 在下面数组追加一条
//   3) index.html 里把 js/app.js / js/data.js 的 ?v= 版本号 +1
//
// 字段说明：
//   id          深链锚点，页面用 #m=<id> 直接打开这个产物
//   file        相对本目录的产物路径（artifacts/ 下的原始文件名）
//   name        模型名（卡片标题主体）
//   family      模型家族，卡片上的分类小字
//   quant       量化格式，如 Q4_K_M / IQ3_XXS
//   variant     可选变体后缀，如 abliterated / UkisAI，拼在标题里
//   params      参数量
//   think       可选推理档标注，如 xhigh，拼在量化后面
//   fmt         产物格式：SVG（独立 .svg 文档）或 HTML（包装页 / 扩展名为 .html）
//   tps         生成速度 tokens/s（文件名末位数字，实测值）
//   uploadedAt  收录日期 YYYY-MM-DD（暂按文件落盘日期填写）
//   note        一句话观察备注：画面内容 + 动画表现，不评分
//   tags        2–3 个短标签
window.PANDA_BENCH = [
  {
    id: "minicpm5-15b-q4km",
    file: "artifacts/MiniCPM5-15B-A2.5B-GGUF · Q4_K_M-panda-182.8.html",
    name: "MiniCPM5-15B-A2.5B",
    family: "MiniCPM",
    quant: "Q4_K_M",
    params: "15B-A2.5B",
    fmt: "HTML",
    tps: 182.8,
    uploadedAt: "2026-12-07",
    note: "蓝色火车载着熊猫横穿画面循环驶过，烟囱冒烟、远山轨道齐全，运动连贯。",
    tags: ["场景完整", "火车横穿", "循环动画"]
  },
  {
    id: "qwen4-35b-udq4km",
    file: "artifacts/Qwen4-35B-A3B-GGUF · UD-Q4_K_M-xhight-panda-41.6.html",
    name: "Qwen4-35B-A3B",
    family: "Qwen4",
    quant: "UD-Q4_K_M",
    think: "xhigh",
    params: "35B-A3B",
    fmt: "HTML",
    tps: 41.6,
    uploadedAt: "2026-12-20",
    note: "火车一直停在站台不出发，只有太阳、云、飞鸟等环境动效；熊猫头探在驾驶室窗口。",
    tags: ["火车静止", "环境动效", "熊猫在驾驶室"]
  },
  {
    id: "qwen4-abliterated-iq3xxs",
    file: "artifacts/Qwen4-35B-A3B·GSQ-RCO-IQ3_XXS-abliterated-xhight-panda-171.0.svg",
    name: "Qwen4-35B-A3B",
    family: "Qwen4",
    quant: "IQ3_XXS",
    variant: "abliterated",
    think: "xhigh",
    params: "35B-A3B",
    fmt: "SVG",
    tps: 171.0,
    uploadedAt: "2026-12-21",
    note: "熊猫戴红围巾坐在平板车上，车身静止，仅靠速度线表现前进。",
    tags: ["火车静止", "速度线", "平板车"]
  },
  {
    id: "qwen4-iq3xxs",
    file: "artifacts/Qwen4-35B-A3B·GSQ-RCO-IQ3_XXS-xhight-panda-154.8.svg",
    name: "Qwen4-35B-A3B",
    family: "Qwen4",
    quant: "IQ3_XXS",
    think: "xhigh",
    params: "35B-A3B",
    fmt: "SVG",
    tps: 154.8,
    uploadedAt: "2026-12-21",
    note: "熊猫站在车顶挥手，黑色蒸汽机车细节完整，画面运动明显。",
    tags: ["熊猫挥手", "机车细节", "运动明显"]
  },
  {
    id: "qwen4-q3k",
    file: "artifacts/Qwen4-35B-A3B·GSQ-RCO-Q3_K-xhight-panda-182.3.svg",
    name: "Qwen4-35B-A3B",
    family: "Qwen4",
    quant: "Q3_K",
    think: "xhigh",
    params: "35B-A3B",
    fmt: "SVG",
    tps: 182.3,
    uploadedAt: "2026-12-21",
    note: "熊猫骑在锅炉上，背景树木滚动、车轮旋转，运动连贯。",
    tags: ["背景滚动", "车轮旋转", "熊猫骑乘"]
  },
  {
    id: "qwen4-q3kxxs",
    file: "artifacts/Qwen4-35B-A3B·GSQ-RCO-Q3_K_XXS-xhight-panda-219.1.svg",
    name: "Qwen4-35B-A3B",
    family: "Qwen4",
    quant: "Q3_K_XXS",
    think: "xhigh",
    params: "35B-A3B",
    fmt: "SVG",
    tps: 219.1,
    uploadedAt: "2026-12-20",
    note: "车轮旋转、烟囱冒烟，熊猫脸贴在驾驶室窗口，运动明显。",
    tags: ["车轮旋转", "冒烟", "熊猫在驾驶室"]
  },
  {
    id: "qwen4-ukisai-iq3xxs",
    file: "artifacts/Qwen4-35B-A3B·UkisAI-GSQ-RCO-IQ3_XXS-xhight-panda-206.9.svg",
    name: "Qwen4-35B-A3B",
    family: "Qwen4",
    quant: "IQ3_XXS",
    variant: "UkisAI",
    think: "xhigh",
    params: "35B-A3B",
    fmt: "SVG",
    tps: 206.9,
    uploadedAt: "2026-12-21",
    note: "山体视差滚动、冒烟，熊猫坐在车顶；画面下缘裁切偏紧。",
    tags: ["视差背景", "熊猫在车顶", "下缘裁切"]
  },
  {
    id: "ternary-bonsai-25-q2",
    file: "artifacts/Ternary-Bonsai-2.5-27B-GGUF · Q2_0-xhight-panda-81.7.html",
    name: "Ternary-Bonsai-2.5-27B",
    family: "Ternary-Bonsai",
    quant: "Q2_0",
    think: "xhigh",
    params: "27B",
    fmt: "HTML",
    tps: 81.7,
    uploadedAt: "2026-12-20",
    note: "场景最完整：煤车、红色火车、横幅「熊猫号，出发！」、熊猫挥旗；车身居中、背景滚动。",
    tags: ["场景完整", "横幅", "背景滚动"]
  },
  {
    id: "underdog-saluki-iq2mix",
    file: "artifacts/Underdog-Saluki-27B-1.0 · IQ2-mix-xhight-panda-43.0.svg",
    name: "Underdog-Saluki-27B-1.0",
    family: "Underdog-Saluki",
    quant: "IQ2-mix",
    think: "xhigh",
    params: "27B",
    fmt: "SVG",
    tps: 43.0,
    uploadedAt: "2026-12-20",
    note: "熊猫坐在绿色火车顶上，帧间变化弱、运动感差，画面下缘裁切无地面。",
    tags: ["运动弱", "下缘裁切", "熊猫在车顶"]
  },
  {
    id: "nemotron-labs-cascade-3-30b-a3b-fiskq-q5_0",
    file: "artifacts/Nemotron-Labs-Cascade-3-30B-A3B-FiskQ-GGUF · Q5_0-think-panda-36.6.svg",
    name: "Nemotron-Labs-Cascade-3-30B-A3B",
    family: "Nemotron",
    quant: "FiskQ-Q5_0",
    think: "think",
    params: "30B-A3B",
    fmt: "SVG",
    tps: 36.6,
    uploadedAt: "2026-12-23",
    note: "熊猫坐在黑色火车里，车身只上下轻晃，烟囱冒烟往上飘，白色速度线来回伸缩；轮子在转但整辆车不前进，云和草地也不动。",
    tags: ["火车静止", "烟雾飘散", "背景静止"]
  }
];