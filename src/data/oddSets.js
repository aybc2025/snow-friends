import { PIC } from './pictures.js';

// Odd one. Level 1: three identical + one different. Level 2: a category with an outsider.
// Level 3: colour, shape or size. Items are { id, pic, scale }.
const item = (id, scale = 1) => ({ id, pic: PIC[id], scale });

export const IDENTICAL_POOL = ['snowman', 'penguin', 'fox', 'owl', 'bear', 'star', 'moon', 'apple', 'gift', 'glove', 'sled', 'dog', 'cat', 'car', 'banana', 'cake'];

export const CATEGORIES = {
  winter: ['snowman', 'sled', 'glove', 'scarf', 'snowflake'],
  animals: ['bear', 'fox', 'owl', 'penguin', 'dog', 'cat'],
  fruit: ['apple', 'banana', 'grapes', 'orange', 'lemon'],
  vehicles: ['car', 'bus', 'train', 'plane', 'rocket'],
  treats: ['icecream', 'pizza', 'cake', 'candy'],
};

export const COLOR_CIRCLES = ['red circle', 'blue circle', 'green circle', 'yellow circle', 'purple circle', 'orange circle'];
export const SHAPE_PAIRS = [['blue circle', 'blue square'], ['red circle', 'red square'], ['green circle', 'green square'], ['yellow circle', 'yellow square']];
export const SIZE_POOL = ['apple', 'star', 'bear', 'gift', 'snowman', 'banana'];

export { item };
