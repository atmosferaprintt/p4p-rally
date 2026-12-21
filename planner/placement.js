import { CATALOG, createItem, findPosition } from './model.js';

// A failed automatic search must not prevent manual placement and correction.
export function planAddition(state, type, source) {
  const definition = CATALOG.find(entry => entry.type === type);
  if (!definition) throw new RangeError(`Unknown planner item type: ${type}`);
  const { w, h } = source || definition;
  const orientations = w === h ? [[w, h]] : [[w, h], [h, w]];
  for (let index = 0; index < orientations.length; index++) {
    const [width, depth] = orientations[index];
    const position = findPosition(state, width, depth);
    if (position) {
      return {
        item: { ...createItem(type, position.x, position.y), w: width, h: depth, ...(source?.color ? {color:source.color} : {}), rotation: ((source?.rotation||0)+(index===1?90:0))%360 },
        automatic: true,
        rotated: index === 1,
      };
    }
  }
  const center = (extent, size) => Math.max(0, Math.min(
    Math.round(extent - size) / 2,
    Math.floor((extent - size) * 2) / 2,
  ));
  return {
    item: { ...createItem(type, center(state.width, w), center(state.depth, h)), w, h, ...(source?.color ? {color:source.color} : {}), rotation:source?.rotation||0 },
    automatic: false,
    rotated: false,
  };
}
