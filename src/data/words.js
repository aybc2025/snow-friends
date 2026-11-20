// Spelling words. Level 1 = 3 letters, level 2 = 4, level 3 = 5–6.
const L1 = { cat: '🐱', dog: '🐶', sun: '☀️', hat: '🎩', bus: '🚌', pig: '🐷', cow: '🐮', egg: '🥚', car: '🚗', bee: '🐝', fox: '🦊', owl: '🦉', key: '🔑', ice: '🧊', bed: '🛏️', box: '📦' };
const L2 = { star: '⭐', cake: '🎂', bear: '🐻', fish: '🐟', boot: '🥾', moon: '🌙', frog: '🐸', duck: '🦆', tree: '🌳', bird: '🐦', ball: '⚽', book: '📖', milk: '🥛', sock: '🧦', lion: '🦁', drum: '🥁', gift: '🎁', kite: '🪁' };
const L3 = { apple: '🍎', crown: '👑', banana: '🍌', castle: '🏰', glove: '🧤', house: '🏠', tiger: '🐯', zebra: '🦓', horse: '🐴', mouse: '🐭', plane: '✈️', train: '🚂', truck: '🚚', robot: '🤖', pizza: '🍕', bread: '🍞', grape: '🍇', lemon: '🍋', sheep: '🐑', whale: '🐳', snake: '🐍', panda: '🐼', rabbit: '🐰', turtle: '🐢', flower: '🌸', rocket: '🚀', orange: '🍊' };

const make = (obj, level) => Object.entries(obj).map(([word, pic]) => ({ word, pic, level }));
export const WORDS = [...make(L1, 1), ...make(L2, 2), ...make(L3, 3)];
export const NAME_PIC = '🌟';
export const MAX_NAME_IN_GAME = 8;
