'use strict';

// Stored mixes use the original preset index for their artwork. Keep the order stable.
const pictures = [
  'images/lake.webp',
  'images/coast.webp',
  'images/pine.webp',
  'images/cabin.webp',
  'images/valley.webp',
  'images/train.webp',
];
const preset = [
  ['极光湖畔', ['lake', 68], ['wind', 43], ['bell', 26]],
  ['落日海岸', ['sea', 72], ['wind', 36], ['piano', 24]],
  ['雨落松林', ['rain', 68], ['thunder', 28], ['leaf', 37]],
  ['初雪木屋', ['fire', 72], ['wind', 26], ['piano', 31]],
  ['山谷清晨', ['brook', 54], ['bird', 45], ['leaf', 31]],
  ['夜行列车', ['train', 62], ['rain', 38], ['pad', 30]],
];
const defaults = () =>
  preset.map(([title, ...mix], pic) => ({
    id: 's' + pic,
    pic,
    title,
    parts: mix.map(([id, level]) => ({ id, level, muted: false })),
    liked: false,
    used: 0,
  }));

// Local keyword matcher. Explicit sounds come first, followed by context and mood.
const lexicon = {
  lake: /湖水|湖畔|湖面|湖边|水波|涟漪|湖|水声|lake/i,
  wind: /松风|微风|晚风|山风|大风|海风|风声|凉风|吹风|风吹|风(?!铃)|草原|山顶|wind(?!\s*chime)|breeze/i,
  bell: /风铃|铃声|钟声|铃铛|铃音|chime|bell/i,
  sea: /海浪|海边|大海|海滩|海岸|海洋|海岛|海面|海水|沙滩|沙洲|浪声|潮汐|浪花|波涛|海|潮声|ocean|sea|beach|wave/i,
  rain: /细雨|大雨|小雨|雨声|阵雨|暴雨|下雨|雨|屋檐|滴答|\brain\b/i,
  thunder: /雷声|打雷|雷鸣|雷|闪电|风暴|thunder|storm/i,
  fire: /篝火|炉火|壁炉|柴火|烤火|火堆|营火|燃烧|露营|火焰|炭火|fire|camp/i,
  bird: /鸟鸣|鸟叫|鸟声|小鸟|鸟|布谷|雀|莺|bird/i,
  insect: /虫鸣|虫叫|蟋蟀|蝉|蛙|夏夜|虫|insect|cricket/i,
  brook: /溪水|溪流|小溪|山泉|泉水|河流|流水|瀑布|河边|小河|溪|泉|stream|river/i,
  piano: /钢琴|琴声|弹琴|轻音乐|音乐|piano|music/i,
  train: /火车|列车|铁轨|地铁|高铁|车厢|轨道|train/i,
  noise: /白噪音|白噪声|噪声|噪音|空调|电扇|白噪|noise|风扇/i,
  leaf: /树叶|落叶|树梢|树影|竹叶|竹林|树枝|沙沙|leaf|leaves/i,
  pad: /和弦|空灵|冥想|氛围|太空|宇宙|星空|星河|星际|星辰|星球|pad|space/i,
};
function match(text) {
  const picks = [],
    ban = new Set(),
    explicit = [];
  let pic = -1;
  for (const [id, re] of Object.entries(lexicon)) {
    const m = re.exec(text);
    if (!m) continue;
    const before = text.slice(Math.max(0, m.index - 8), m.index),
      after = text.slice(m.index + m[0].length, m.index + m[0].length + 6);
    if (
      /(?:没有|不要|不想听|不加|去掉|去除|关掉|除去|无|别加|不要有|不要听|不需要|免去|no\s?|without\s?)(?:一点|一点点|任何|的|其他)?$/i.test(
        before
      )
    ) {
      ban.add(id);
      continue;
    }
    let level = ['thunder', 'bird', 'bell', 'piano', 'pad', 'insect'].includes(id) ? 42 : 63;
    if (
      /^(?:的声音|声|音量)?(?:更)?(?:小|低|轻|弱|少|远|淡|柔)/.test(after) ||
      /轻轻|微弱|远处|遥远|轻柔|微微|很小|一点|隐约|轻微/.test(before) ||
      /细雨|小雨|微风/.test(m[0])
    )
      level = 29;
    if (
      /^(?:的声音|声|音量)?(?:更)?(?:大|高|重|响|强|多|近)/.test(after) ||
      /很大|强烈|响亮|很响/.test(before) ||
      /大雨|暴雨|大风/.test(m[0])
    )
      level = 83;
    const percent = after.match(/^(?:音量|声)?\s*(\d{1,3})\s*[%％]/);
    if (percent) level = Math.min(100, parseInt(percent[1]));
    explicit.push({ id, level, at: m.index });
  }
  function add(id, level) {
    if (!ban.has(id) && !picks.some((p) => p.id === id) && picks.length < 4)
      picks.push({ id, level, muted: false });
  }
  explicit.sort((a, b) => a.at - b.at).forEach((p) => add(p.id, p.level));
  const places = [
    [/海|沙滩|日落|黄昏|夕阳|傍晚|落日|ocean|beach|sunset/i, 1],
    [/木屋|壁炉|篝火|雪|冬|炉|火堆|温暖|露营|小屋|fire|snow/i, 3],
    [/城市|车|夜班|咖啡|街|都市|地铁|书店|书房|city|cafe|train/i, 5],
    [/下雨|雨|雷|风暴|雾|雨林|\brain\b|storm/i, 2],
    [/极光|湖|星空|星光|繁星|银河|月|夜|太空|宇宙|aurora|night/i, 0],
    [/林|山|早|清晨|晨|溪|泉|瀑布|流水|鸟|夏|春|秋|谷|自然|河|树|草|公园|花园|forest|morning/i, 4],
  ];
  for (const [pattern, index] of places)
    if (pattern.test(text)) {
      pic = index;
      break;
    }
  const solo = /只(?:要|听|有|想听|保留)|单独|纯粹|纯净|纯(?:雨|海|白)|only/i.test(text) && picks.length;
  if (!solo) {
    if (/林|树林|竹|森林|公园|forest/i.test(text)) {
      add('leaf', 38);
      if (!picks.length || picks.length === 1) add('wind', 40);
    }
    if (/早晨|清晨|早上|鸟语|春日|morning/i.test(text)) add('bird', 36);
    if (/专注|自习|办公|工作|学习|读书|阅读|图书馆|写作|书房|focus/i.test(text)) {
      add('noise', 33);
      add('rain', 43);
      if (pic < 0) pic = 2;
    }
    if (/咖啡|书店|书吧|cafe/i.test(text)) {
      add('piano', 42);
      add('noise', 26);
    }
    if (
      /助眠|入睡|睡觉|深夜|睡前|失眠|放空|安静|平静|放松|休息|平和|舒缓|宁静|睡|冥想|relax|sleep/i.test(text)
    ) {
      add('wind', 24);
      add('pad', 25);
      if (pic < 0) pic = 0;
    }
    if (pic === -1 && picks.length)
      pic = ['rain', 'thunder'].includes(picks[0].id)
        ? 2
        : ['leaf', 'bird', 'brook'].includes(picks[0].id)
          ? 4
          : 0;
    if (pic >= 0) {
      const count = Math.max(picks.length, 3);
      for (let [id, level] of preset[pic].slice(1)) {
        if (picks.length >= count) break;
        add(id, picks.length ? Math.round(level * 0.68) : level);
      }
    }
  }
  if (!picks.length) return null;
  return {
    id: 's' + Date.now(),
    pic: Math.max(0, pic),
    title: text,
    parts: picks,
    liked: false,
    used: Date.now(),
  };
}
