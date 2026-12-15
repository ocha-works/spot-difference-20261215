// The four hunts, in rising difficulty. Each scene painter receives the set
// of difference ids to paint differently; the left panel always gets the
// empty set, the right panel gets every id in the scene.

import { HARBOR_DIFFERENCES, paintHarborScene } from './scene-harbor.js';
import { GLASSHOUSE_DIFFERENCES, paintGlasshouseScene } from './scene-glasshouse.js';
import { MARKET_DIFFERENCES, paintMarketScene } from './scene-market.js';
import { CABIN_DIFFERENCES, paintCabinScene } from './scene-cabin.js';

export const SCENE_WIDTH = 600;
export const SCENE_HEIGHT = 450;

export const SCENES = [
  {
    name: 'Moonlit Harbor',
    subtitle: 'Scene 1 · warm-up',
    seconds: 180,
    differences: HARBOR_DIFFERENCES,
    paint: paintHarborScene,
  },
  {
    name: 'The Glasshouse',
    subtitle: 'Scene 2 · keep looking',
    seconds: 180,
    differences: GLASSHOUSE_DIFFERENCES,
    paint: paintGlasshouseScene,
  },
  {
    name: 'Lantern Market',
    subtitle: 'Scene 3 · busy stalls',
    seconds: 170,
    differences: MARKET_DIFFERENCES,
    paint: paintMarketScene,
  },
  {
    name: 'Snowy Cabin',
    subtitle: 'Scene 4 · the hard one',
    seconds: 160,
    differences: CABIN_DIFFERENCES,
    paint: paintCabinScene,
  },
];

export function totalDifferenceCount() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
