/**
 * Mutable input bridge shared by the DOM joystick/HUD and the R3F render loop.
 * Keeping per-frame input outside React state avoids re-rendering the canvas.
 */
export const controlState = {
  keys: new Set<string>(),
  joystickX: 0,
  joystickZ: 0,
  sprint: false,
};

export function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}
