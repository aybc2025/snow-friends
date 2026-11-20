// Where the friends stand on each screen. x = fraction of width, h = fraction of height.
const LAND = {
  game: { mira: [0.075, 0.31], tali: [0.185, 0.30], penguin: [0.30, 0.19], snowman: [0.90, 0.31] },
  home: { mira: [0.075, 0.31], tali: [0.185, 0.30], penguin: [0.50, 0.19], snowman: [0.90, 0.31] },
};
const PORT = {
  game: { mira: [0.14, 0.20], tali: [0.30, 0.195], penguin: [0.50, 0.115], snowman: [0.86, 0.20] },
  home: { mira: [0.14, 0.20], tali: [0.30, 0.195], penguin: [0.50, 0.115], snowman: [0.86, 0.20] },
};
export function actorLayout(screen, W, H) {
  const set = H > W ? PORT : LAND;
  return set[screen === 'home' ? 'home' : 'game'];
}
