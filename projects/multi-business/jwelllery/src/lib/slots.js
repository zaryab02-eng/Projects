// A tiny registry. Components say "a jewel belongs here" and the 3D layer (Floaters) reads it every frame.
const slots = new Set();
const listeners = new Set();
let uid = 0;

export function registerSlot(slot) {
  slot.id = ++uid;
  slot.state = {};
  slots.add(slot);
  listeners.forEach((f) => f());
  return () => {
    slots.delete(slot);
    listeners.forEach((f) => f());
  };
}
export const getSlots = () => slots;
export const onSlotsChange = (f) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

// mouse position, -1 to 1 (updated by the 3D layer, used to tilt the hero ring)
export const pointer = { x: 0, y: 0 };
