// Fixed logical layout of the 1260x712 stage. Input mapping and rendering
// both read these rectangles so clicks always land where things are drawn.

export const STAGE_WIDTH = 1260;
export const STAGE_HEIGHT = 712;

export const LEFT_PANEL = { x: 16, y: 116, width: 600, height: 450 };
export const RIGHT_PANEL = { x: 644, y: 116, width: 600, height: 450 };
export const PANELS = [LEFT_PANEL, RIGHT_PANEL];

export const BUTTONS = [
  { id: 'hint', x: 16, y: 640, width: 210, height: 52, label: 'Hint  (H)' },
  { id: 'pause', x: 242, y: 640, width: 180, height: 52, label: 'Pause  (P)' },
  { id: 'restart', x: 438, y: 640, width: 200, height: 52, label: 'Restart  (R)' },
  { id: 'sound', x: 654, y: 640, width: 200, height: 52, label: 'Sound  (M)' },
  { id: 'primary', x: 950, y: 640, width: 294, height: 52, label: 'Start' },
];

// The big centre button on title / clear / time-up overlays.
export const OVERLAY_BUTTON = { x: 480, y: 452, width: 300, height: 64 };

export function panelAtPoint(stageX, stageY) {
  for (let index = 0; index < PANELS.length; index++) {
    const panel = PANELS[index];
    if (
      stageX >= panel.x && stageX <= panel.x + panel.width
      && stageY >= panel.y && stageY <= panel.y + panel.height
    ) {
      return {
        panelIndex: index,
        sceneX: stageX - panel.x,
        sceneY: stageY - panel.y,
      };
    }
  }
  return null;
}

export function buttonAtPoint(stageX, stageY) {
  return BUTTONS.find((button) => (
    stageX >= button.x && stageX <= button.x + button.width
    && stageY >= button.y && stageY <= button.y + button.height
  )) || null;
}

export function pointInRect(stageX, stageY, rect) {
  return stageX >= rect.x && stageX <= rect.x + rect.width
    && stageY >= rect.y && stageY <= rect.y + rect.height;
}
