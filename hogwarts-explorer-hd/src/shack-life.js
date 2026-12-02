// The Shrieking Shack's friendly life (task 3 fills this in): the owl, the mouse, the creaking closet door, the hidden coins.
export function attachLife(R) { R.life = { on: false }; }
export function tickLife() {}
export const lifeState = (R) => (R.life ? { ...R.life } : null);
