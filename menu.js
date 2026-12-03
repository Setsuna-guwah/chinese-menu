// Shared menu data + order logic for every prototype.
// Vocabulary is limited to the class slides "Ordering Food" and "Ordering Drinks".

const MW = { // measure words (grammar point: 我 + 要 + 一 + MW + item)
  碗: { py: 'wǎn', en: 'bowl' },
  份: { py: 'fèn', en: 'order' },
  杯: { py: 'bēi', en: 'glass' },
  瓶: { py: 'píng', en: 'bottle' },
};

const FOODS = [
  { id: 'mifan',   zh: '米饭', py: 'mǐ fàn',   en: 'Cooked rice',    mw: '碗', price: 3,  icon: 'bowl',  pal: { a: '#fbfaf3', b: '#e4ddc4', c: '#c0392b', d: '#922b21' } },
  { id: 'miantiao',zh: '面条', py: 'miàn tiáo', en: 'Noodles',        mw: '碗', price: 16, icon: 'bowl',  pal: { a: '#f2cf7a', b: '#c7832e', c: '#2e86c1', d: '#1b4f72' } },
  { id: 'huntun',  zh: '馄饨', py: 'hún tun',   en: 'Wonton soup',    mw: '碗', price: 14, icon: 'bowl',  pal: { a: '#f4ead2', b: '#7fb85a', c: '#16a085', d: '#0e6655' } },
  { id: 'tang',    zh: '汤',   py: 'tāng',      en: 'Soup',           mw: '碗', price: 10, icon: 'bowl',  pal: { a: '#e8a33d', b: '#5a9e4b', c: '#8e44ad', d: '#5b2c6f' } },
  { id: 'baozi',   zh: '包子', py: 'bāo zi',    en: 'Steamed buns',   mw: '份', price: 8,  icon: 'bun',   pal: { a: '#fbf3e0', b: '#e6d3a8' } },
  { id: 'jiaozi',  zh: '饺子', py: 'jiǎo zi',   en: 'Dumplings',      mw: '份', price: 18, icon: 'dumpling', pal: { a: '#f6edd6', b: '#d9c58f' } },
  { id: 'zhaji',   zh: '炸鸡', py: 'zhá jī',    en: 'Fried chicken',  mw: '份', price: 26, icon: 'plate', pal: { a: '#d68a2e', b: '#a85a17' } },
  { id: 'ya',      zh: '鸭',   py: 'yā',        en: 'Duck',           mw: '份', price: 68, icon: 'plate', pal: { a: '#b5532a', b: '#7a2f14' } },
  { id: 'yu',      zh: '鱼',   py: 'yú',        en: 'Fish',           mw: '份', price: 48, icon: 'fish',  pal: { a: '#8fb3c4', b: '#4f6f80' } },
  { id: 'xia',     zh: '虾',   py: 'xiā',       en: 'Shrimp',         mw: '份', price: 42, icon: 'plate', pal: { a: '#f08a5d', b: '#fff1e6' } },
  { id: 'zhurou',  zh: '猪肉', py: 'zhū ròu',   en: 'Pork',           mw: '份', price: 30, icon: 'plate', pal: { a: '#e9a0a0', b: '#fff1e6' } },
  { id: 'niurou',  zh: '牛肉', py: 'niú ròu',   en: 'Beef',           mw: '份', price: 38, icon: 'plate', pal: { a: '#8b3a2b', b: '#c45a3c' } },
  { id: 'yangrou', zh: '羊肉', py: 'yáng ròu',  en: 'Lamb',           mw: '份', price: 36, icon: 'plate', pal: { a: '#a8553d', b: '#e8c9a0' } },
];

const DRINKS = [
  { id: 'qingdao', zh: '青岛啤酒', py: 'qīng dǎo pí jiǔ', en: 'Tsingtao beer', mw: '瓶', price: 12, icon: 'bottle',   pal: { a: '#3d8b3d', b: '#e8e2c8', c: '#c9a227' } },
  { id: 'pijiu',   zh: '啤酒',   py: 'pí jiǔ',       en: 'Beer',          mw: '杯', price: 8,  icon: 'cup',      pal: { a: '#f2b632', b: '#ffffff' } },
  { id: 'hongjiu', zh: '红酒',   py: 'hóng jiǔ',     en: 'Red wine',      mw: '杯', price: 38, icon: 'wine',     pal: { a: '#8e1b2e' } },
  { id: 'baiputao',zh: '白葡萄酒', py: 'bái pú táo jiǔ', en: 'White wine',  mw: '杯', price: 42, icon: 'wine',     pal: { a: '#efe39a' } },
  { id: 'baijiu',  zh: '白酒',   py: 'bái jiǔ',      en: 'Liquor',        mw: '杯', price: 30, icon: 'shot',     pal: { a: '#eef6f8' } },
  { id: 'xiangbin',zh: '香槟酒', py: 'xiāng bīn jiǔ', en: 'Champagne',    mw: '杯', price: 58, icon: 'flute',    pal: { a: '#f3dc8a', b: '#fffbe6' } },
  { id: 'jiwei',   zh: '鸡尾酒', py: 'jī wěi jiǔ',   en: 'Cocktail',      mw: '杯', price: 45, icon: 'cocktail', pal: { a: '#f06aa0', b: '#9bd34a' } },
  { id: 'kele',    zh: '可乐',   py: 'kě lè',        en: 'Cola',          mw: '瓶', price: 5,  icon: 'bottle',   pal: { a: '#4a1e12', b: '#d62828', c: '#d62828' } },
  { id: 'niunai',  zh: '牛奶',   py: 'niú nǎi',      en: 'Milk',          mw: '杯', price: 6,  icon: 'cup',      pal: { a: '#ffffff', b: '#eeeeee' } },
  { id: 'guozhi',  zh: '果汁',   py: 'guǒ zhī',      en: 'Juice',         mw: '杯', price: 12, icon: 'cup',      pal: { a: '#c4447a', b: '#ffd6e6' } },
  { id: 'chengzhi',zh: '橙汁',   py: 'chéng zhī',    en: 'Orange juice',  mw: '杯', price: 12, icon: 'cup',      pal: { a: '#f7941d', b: '#ffd08a' } },
  { id: 'pingguo', zh: '苹果汁', py: 'píng guǒ zhī', en: 'Apple juice',   mw: '杯', price: 12, icon: 'cup',      pal: { a: '#e9c46a', b: '#9bd34a' } },
  { id: 'bingshui',zh: '冰水',   py: 'bīng shuǐ',    en: 'Ice water',     mw: '杯', price: 2,  icon: 'cup',      pal: { a: '#a9d8f0', b: '#ffffff' } },
];

const ALL = [...FOODS, ...DRINKS];
const byId = Object.fromEntries(ALL.map(i => [i.id, i]));

// ---------- voxel pixel icons (12x12) ----------
// a/b/c/d = item palette, w = white rim, s = plate shadow, g = glass
const ICONS = {
  bowl: ['............','............','............','...aabaab...','.aabaaabaaa.','wwwwwwwwwwww','.cccccccccc.','.dddddddddd.','..cccccccc..','...cccccc...','....dddd....','...dddddd...'],
  plate: ['............','............','............','............','....aaab....','..aaabaaaa..','.aaaaaabaaa.','.abaaaaaaba.','wwwwwwwwwwww','.ssssssssss.','............','............'],
  fish: ['............','............','............','............','...aaaaa..a.','.aabaaaaaaa.','.abaaaaaaaa.','..aaaaa...a.','wwwwwwwwwwww','.ssssssssss.','............','............'],
  bun: ['............','............','............','.....bb.....','....aaaa....','...aaaaaa...','..aaaaaaaa..','..abaaaaba..','wwwwwwwwwwww','.ssssssssss.','............','............'],
  dumpling: ['............','............','............','............','..b.b..b.b..','.aaaa.aaaa..','aaaaaaaaaaa.','.abaa.aaba..','wwwwwwwwwwww','.ssssssssss.','............','............'],
  bottle: ['.....cc.....','.....aa.....','.....aa.....','....aaaa....','...aaaaaa...','...aaaaaa...','...bbbbbb...','...bbbbbb...','...bbbbbb...','...aaaaaa...','...aaaaaa...','....aaaa....'],
  wine: ['..gggggggg..','..g......g..','..gaaaaaag..','..gaaaaaag..','...gaaaag...','....gggg....','.....gg.....','.....gg.....','.....gg.....','.....gg.....','...gggggg...','............'],
  flute: ['....gggg....','....g..g....','....gbag....','....gaag....','....gabg....','....gaag....','.....gg.....','.....gg.....','.....gg.....','.....gg.....','...gggggg...','............'],
  cocktail: ['gggggggggbb.','.gaaaaaaagbb','..gaaaaag...','...gaaag....','....gag.....','.....g......','.....g......','.....g......','.....g......','...ggggg....','............','............'],
  cup: ['............','..gggggggg..','..g......g..','..gaaaaaag..','..gabaaaag..','..gaaaabag..','..gaaaaaag..','..gaaaaaag..','..gaaaaaag..','..gaaaaaag..','..gggggggg..','............'],
  shot: ['............','............','............','............','...gggggg...','...g....g...','...gaaaag...','...gaaaag...','...gaaaag...','...gaaaag...','...gggggg...','............'],
};
const BASE_PAL = { w: '#ffffff', s: '#cfc8b4', g: '#bfe3f2' };

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
}

// Each filled pixel is drawn as a little cube: darker extrusion first, then the face.
function voxelSVG(item, opts = {}) {
  const depth = opts.depth ?? 0.4;
  const pal = { ...BASE_PAL, ...item.pal };
  const grid = ICONS[item.icon];
  const cells = [];
  grid.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) cells.push([x, y, pal[ch]]); }));
  const side = cells.map(([x, y, c]) => `<rect x="${x + depth}" y="${y + depth}" width="1" height="1" fill="${shade(c, 0.62)}"/>`).join('');
  const face = cells.map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`).join('');
  const lines = opts.grid === false ? '' : cells.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="none" stroke="rgba(0,0,0,.10)" stroke-width=".05"/>`).join('');
  return `<svg viewBox="-0.2 -0.2 ${12.8 + depth} ${12.8 + depth}" role="img" aria-label="${item.en}" shape-rendering="crispEdges">${side}${face}${lines}</svg>`;
}

// ---------- numbers + sentence ----------
const NUM = [null, ['一', 'yī'], ['两', 'liǎng'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ'], ['十', 'shí']];
const MAX_QTY = 10; // shortcut: Chinese numerals only go to 十, raise if bigger orders matter

function numPy(n, mw) {
  if (n !== 1) return NUM[n][1];
  return /[àèìòùǜ]/.test(MW[mw].py) ? 'yí' : 'yì'; // 一 tone change: yí before 4th tone, yì otherwise
}

const Order = {
  party: 1,
  lines: {}, // id -> qty
  subs: [],
  on(fn) { this.subs.push(fn); fn(this); },
  emit() { this.subs.forEach(fn => fn(this)); },
  add(id, d = 1) {
    const q = Math.max(0, Math.min(MAX_QTY, (this.lines[id] || 0) + d));
    if (q) this.lines[id] = q; else delete this.lines[id];
    this.emit();
  },
  setParty(n) { this.party = n; this.emit(); },
  clear() { this.lines = {}; this.emit(); },
  items() { return Object.entries(this.lines).map(([id, q]) => ({ ...byId[id], qty: q })); },
  count() { return Object.values(this.lines).reduce((a, b) => a + b, 0); },
  total() { return this.items().reduce((s, i) => s + i.price * i.qty, 0); },
  sentence() {
    const its = this.items();
    if (!its.length) return null;
    const we = this.party > 1;
    const zh = (we ? '我们要' : '我要') + its.map(i => NUM[i.qty][0] + i.mw + i.zh).join('、') + '。';
    const py = (we ? 'Wǒmen yào ' : 'Wǒ yào ') + its.map(i => `${numPy(i.qty, i.mw)} ${MW[i.mw].py} ${i.py}`).join(', ') + '.';
    const en = (we ? 'We want ' : 'I want ') + its.map(i => `${i.qty} ${MW[i.mw].en}${i.qty > 1 ? 's' : ''} of ${i.en.toLowerCase()}`).join(', ') + '.';
    return { zh, py, en };
  },
};

function partyLabel(n) { return { zh: NUM[n][0] + '位', py: NUM[n][1] + ' wèi' }; }

// Read Chinese aloud with the browser's built-in voice (if it has one).
function say(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN'; u.rate = 0.8;
  speechSynthesis.speak(u);
}

const yuan = n => '¥' + n;

// Self-check: one-tone rule + sentence builder (shows in console only if broken).
(() => {
  const s = { ...Order, lines: { mifan: 1, zhaji: 1 }, party: 1 }.sentence();
  console.assert(s.zh === '我要一碗米饭、一份炸鸡。', s.zh);
  console.assert(s.py === 'Wǒ yào yì wǎn mǐ fàn, yí fèn zhá jī.', s.py);
})();
