// All lengths are metres. These are editable planning modules, not construction drawings.
export const CATALOG = [
  { type: 'court', name: 'Падел-корт', w: 10.5, h: 20.5, color: '#1448a3', category: 'sport' },
  { type: 'reception', name: 'Ресепшен', w: 6, h: 4, color: '#dfd8c6', category: 'service' },
  { type: 'changing', name: 'Раздевалка', w: 8, h: 5, color: '#b6a18e', category: 'service' },
  { type: 'prayer', name: 'Молельная', w: 4, h: 5, color: '#b3c6ad', category: 'service' },
  { type: 'cafe', name: 'Кафе', w: 8, h: 6, color: '#c59571', category: 'service' },
  { type: 'gym', name: 'Тренажёрный зал', w: 12, h: 10, color: '#8d9cb2', category: 'sport' },
  { type: 'storage', name: 'Склад', w: 4, h: 3, color: '#9e9a90', category: 'service' },
  { type: 'wc', name: 'Санузел', w: 4, h: 4, color: '#9eafb3', category: 'service' },
  { type: 'pilates', name: 'Пилатес', w: 8, h: 7, color: '#ac9cb5', category: 'sport' },
  { type: 'sauna', name: 'Сауна', w: 10, h: 8, color: '#be9a85', category: 'service' },
  { type: 'parking', name: 'Парковка (условный модуль)', w: 12, h: 10, color: '#8e959d', category: 'outdoor' },
  { type: 'column', name: 'Колонна', w: 1, h: 1, color: '#d4352c', category: 'structure' },
 {type:'tree',name:'Дерево в кашпо',w:1.5,h:1.5,color:'#61764c',category:'decor'},
 {type:'bench',name:'Скамья',w:2.5,h:1,color:'#b18b61',category:'decor'},
 {type:'lamp',name:'Светильник',w:.5,h:.5,color:'#c9a563',category:'decor'},
 {type:'planter',name:'Кашпо с растениями',w:2.5,h:1,color:'#778461',category:'decor'},
 {type:'clubhouse',name:'Двухэтажный клубный блок',w:14,h:10,color:'#18364f',category:'service'},
 {type:'bleachers',name:'Трибуны',w:12,h:7.2,color:'#b69a70',category:'service'},
 {type:'showers',name:'Душевые',w:5,h:4,color:'#adc1c7',category:'service'},
 {type:'kitchen',name:'Кухня',w:6,h:5,color:'#c3b8a0',category:'service'},
 {type:'shop',name:'Padel Shop',w:6,h:5,color:'#a68d72',category:'service'},
 {type:'office',name:'Кабинет',w:5,h:4,color:'#c1b394',category:'service'},
 {type:'utility',name:'Техническое помещение',w:4,h:3,color:'#a4aaa8',category:'service'},
];

const EPS = 1e-8;
const positive = value => Number.isFinite(value) && value > 0;
const rectangle = item => item && Number.isFinite(item.x) && Number.isFinite(item.y) && positive(item.w) && positive(item.h);
const boundary = state => state && positive(state.width) && positive(state.depth);
const inside = (item, state, gap = 0) => item.x >= gap - EPS && item.y >= gap - EPS && item.x + item.w <= state.width - gap + EPS && item.y + item.h <= state.depth - gap + EPS;
// A conservative rectangular 1 m clearance envelope for the prototype only.
export const intersects = (a, b, gap = 0) => a.x < b.x + b.w + gap - EPS && a.x + a.w + gap > b.x + EPS && a.y < b.y + b.h + gap - EPS && a.y + a.h + gap > b.y + EPS;
const label = item => CATALOG.find(entry => entry.type === item.type)?.name || 'Объект';

function unionArea(items, width, depth) {
  const rects = items.map(item => ({ x1: Math.max(0, item.x), y1: Math.max(0, item.y), x2: Math.min(width, item.x + item.w), y2: Math.min(depth, item.y + item.h) })).filter(r => r.x2 > r.x1 && r.y2 > r.y1);
  const edges = [...new Set(rects.flatMap(r => [r.x1, r.x2]))].sort((a, b) => a - b);
  let area = 0;
  for (let i = 1; i < edges.length; i++) {
    const left = edges[i - 1], right = edges[i];
    const intervals = rects.filter(r => r.x1 < right && r.x2 > left).map(r => [r.y1, r.y2]).sort((a, b) => a[0] - b[0]);
    let length = 0, end = 0;
    for (const [start, stop] of intervals) {
      length += Math.max(0, stop - Math.max(start, end));
      end = Math.max(end, stop);
    }
    area += (right - left) * length;
  }
  return area;
}

export function validate(state = {}) {
  const issues = [];
  const add = (id, message, ids = []) => issues.push({ id, message, ids });
  const items = Array.isArray(state.items) ? state.items : [];
  const valid = items.filter(rectangle);
  const courts = valid.filter(item => item.type === 'court').length;
  if (!boundary(state)) add('dimensions', 'Укажите положительные конечные ширину и глубину площадки.');
  if (state.mode !== 'indoor' && state.mode !== 'land') add('mode', 'Выберите помещение или участок.');
  if (state.mode === 'land') add('land-unverified', 'Ограничения участка, отступы и разрешения не проверены.');
  if (state.mode === 'indoor' && courts) {
    if (!positive(state.height)) add('height-unknown', 'Укажите свободную высоту помещения над кортами.');
    else if (state.height < 6) add('height-low', 'Свободная высота ниже 6 м: размещение кортов требует пересмотра.');
  }
  for (const item of items) {
    const ids = item?.id == null ? [] : [item.id];
    if (!rectangle(item)) { add('item-dimensions', 'У объекта некорректные координаты или размеры.', ids); continue; }
    if (!CATALOG.some(entry => entry.type === item.type)) add('item-type', 'Неизвестный тип объекта.', ids);
    if (boundary(state)) {
      if (!inside(item, state)) add('boundary', `${label(item)} выходит за границы площадки.`, ids);
      else if (item.type === 'court' && !inside(item, state, 1)) add('court-boundary-clearance', 'До границы меньше 1 м. Это допущение прототипа, не норматив FIP.', ids);
    }
  }
  for (let i = 0; i < valid.length; i++) {
    for (let j = i + 1; j < valid.length; j++) {
      const a = valid[i], b = valid[j], ids = [a.id, b.id].filter(id => id != null);
      if (intersects(a, b)) add('overlap', `${label(a)} и ${label(b)} пересекаются.`, ids);
      else if ((a.type === 'court' || b.type === 'court') && intersects(a, b, 1)) add('court-object-clearance', 'Между кортом и объектом меньше 1 м. Это допущение прототипа, не норматив FIP.', ids);
    }
  }
  const occupied = boundary(state) ? unionArea(valid, state.width, state.depth) : 0;
  return { issues, occupied, remaining: boundary(state) ? Math.max(0, state.width * state.depth - occupied) : 0, courts };
}

export function findPosition(state, w, h) {
  if (!boundary(state) || !positive(w) || !positive(h)) return null;
  const items = Array.isArray(state.items) ? state.items : [];
  // Invalid existing geometry must be corrected before trusting an automatic placement.
  if (items.some(item => !rectangle(item))) return null;
  const court = CATALOG[0];
  const isCourt = (Math.abs(w - court.w) < EPS && Math.abs(h - court.h) < EPS) || (Math.abs(w - court.h) < EPS && Math.abs(h - court.w) < EPS);
  const margin = isCourt ? 1 : 0;
  const maxX = Math.floor((state.width - w - margin + EPS) * 2);
  const maxY = Math.floor((state.depth - h - margin + EPS) * 2);
  for (let row = margin * 2; row <= maxY; row++) {
    for (let col = margin * 2; col <= maxX; col++) {
      const candidate = { x: col / 2, y: row / 2, w, h };
      if (items.every(item => !intersects(candidate, item, isCourt || item.type === 'court' ? 1 : 0))) return { x: candidate.x, y: candidate.y };
    }
  }
  return null;
}

let sequence = 0;
export function createItem(type, x = 0, y = 0) {
  const entry = CATALOG.find(item => item.type === type);
  if (!entry) throw new RangeError(`Unknown planner item type: ${type}`);
  return { id: globalThis.crypto?.randomUUID?.() || `item-${Date.now().toString(36)}-${++sequence}`, type, x, y, w: entry.w, h: entry.h };
}

export function defaultState() {
  return { width: 48, depth: 36, height: 8, mode: 'indoor', items: [
    createItem('court', 2, 2), createItem('court', 14.5, 2), createItem('court', 27, 2),
    createItem('reception', 2, 26), createItem('cafe', 10, 26), createItem('changing', 20, 26),
  ] };
}
