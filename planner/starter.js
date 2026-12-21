import { CATALOG, createItem, findPosition, validate } from './model.js';

export const FORMATS = Object.freeze({
  essential: Object.freeze(['reception', 'changing', 'wc', 'storage']),
  club: Object.freeze(['reception', 'changing', 'wc', 'storage', 'cafe']),
  wellness: Object.freeze(['reception', 'changing', 'wc', 'storage', 'cafe', 'gym', 'sauna']),
});

const geometryIssues = new Set(['dimensions', 'item-dimensions', 'boundary', 'overlap', 'court-boundary-clearance', 'court-object-clearance']);
const bounded = value => Number.isFinite(value) && value >= 5 && value <= 120;

// A starting arrangement, not a feasibility or construction assessment.
// Preserve the supplied area exactly; never expand the floor to fit its contents.
export function generateLayout({ area, width, courts = 3, format = 'club', mode = 'indoor', height = 8 } = {}) {
  if (!Number.isFinite(area) || area <= 0) throw new RangeError('Area must be a positive finite number.');
  if (!Number.isInteger(courts) || courts < 1 || courts > 12) throw new RangeError('Courts must be an integer from 1 to 12.');
  if (!Object.hasOwn(FORMATS, format)) throw new RangeError('Unknown club format.');
  if (mode !== 'indoor' && mode !== 'land') throw new RangeError('Unknown site mode.');
  if (height !== null && (!Number.isFinite(height) || height <= 0)) throw new RangeError('Height must be positive or null when unknown.');
  const derivedWidth = Math.min(120, area / 5, Math.max(5, Math.sqrt(area * 1.4)));
  const actualWidth = width === undefined ? derivedWidth : width;
  const depth = area / actualWidth;
  if (!bounded(actualWidth) || !bounded(depth)) throw new RangeError('Width and depth must both be between 5 and 120 metres.');
  const state = { width: actualWidth, depth, height, mode, items: [] };
  const unplaced = [];

  function add(type, lowerEdge = 0) {
    const entry = CATALOG.find(item => item.type === type);
    const orientations = type === 'court' ? [[entry.w, entry.h], [entry.h, entry.w]] : [[entry.w, entry.h]];
    // Services first use the band beneath the courts, then any safe remaining space.
    const offsets = lowerEdge > 0 ? [lowerEdge, 0] : [0];
    for (const offset of offsets) {
      const available = offset ? {
        ...state,
        depth: state.depth - offset,
        items: state.items.map(item => ({ ...item, y: item.y - offset })),
      } : state;
      for (const [w, h] of orientations) {
        const position = findPosition(available, w, h);
        if (!position) continue;
        const item = { ...createItem(type, position.x, position.y + offset), id: `starter-${state.items.length + 1}`, w, h };
        const candidate = { ...state, items: [...state.items, item] };
        if (validate(candidate).issues.some(issue => geometryIssues.has(issue.id))) continue;
        state.items.push(item);
        return;
      }
    }
    unplaced.push(type);
  }

  for (let count = 0; count < courts; count++) add('court');
  const serviceEdge = state.items.length ? Math.max(...state.items.map(item => item.y + item.h)) + 1 : 0;
  for (const type of FORMATS[format]) add(type, serviceEdge);
  return { state, unplaced };
}
