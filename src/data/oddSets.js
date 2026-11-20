import { PIC } from './pictures.js';

// Odd one. Most rounds are "three different things from one group, and one thing that is not":
// three different winter things and a watermelon. Every picture belongs to exactly one group, so there is
// never a second right answer (no penguin among the animals while it also lives in the snow, no plane
// among sky things). Items are { id, pic, scale }.
const item = (id, scale = 1) => ({ id, pic: PIC[id], scale });

export const CATEGORIES = {
  winter: ['snowman', 'sled', 'glove', 'scarf', 'snowflake', 'coat', 'skate', 'ski'],
  summer: ['sun', 'sunglasses', 'beach umbrella', 'shell', 'icecream'],
  animals: ['bear', 'fox', 'owl', 'dog', 'cat', 'pig', 'cow', 'rabbit', 'lion'],
  plants: ['tree', 'flower', 'mushroom', 'cactus'],
  fruit: ['apple', 'banana', 'grapes', 'orange', 'lemon', 'strawberry', 'pear', 'watermelon'],
  treats: ['cake', 'candy', 'donut', 'cookie', 'cupcake'],
  vehicles: ['car', 'bus', 'train', 'plane', 'rocket', 'bike', 'boat', 'helicopter'],
};

// Groups that are easy to mix up. Harder levels pick the outsider from here (winter things and a summer thing).
export const NEAR = {
  winter: ['summer'], summer: ['winter'],
  fruit: ['treats'], treats: ['fruit'],
  animals: ['plants'], plants: ['animals'],
};

// The app is about winter, so winter is the group of three most often.
export const WINTER_WEIGHT = 3;

// Attribute rounds (a fraction of level 3): one different colour, shape or size.
export const COLOR_CIRCLES = ['red circle', 'blue circle', 'green circle', 'yellow circle', 'purple circle', 'orange circle'];
export const SHAPE_PAIRS = [['blue circle', 'blue square'], ['red circle', 'red square'], ['green circle', 'green square'], ['yellow circle', 'yellow square']];
export const SIZE_POOL = ['apple', 'star', 'bear', 'gift', 'snowman', 'banana'];

export { item };
