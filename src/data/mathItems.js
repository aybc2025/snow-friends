import { PIC } from './pictures.js';

// Count and More. Fruit are the main characters; Count also uses a few winter things.
export const FRUIT = ['apple', 'banana', 'grapes', 'orange', 'lemon', 'strawberry', 'pear', 'watermelon'];
// Only pictures that show ONE thing (the glove emoji is a pair, so three of them look like six).
export const COUNT_THINGS = [...FRUIT, 'star', 'snowflake', 'snowman', 'gift', 'penguin'];
export const mathItem = (id) => ({ id, pic: PIC[id] });

// Count: how many pictures, and how wide the answer buttons range, per level.
export const COUNT_LEVELS = { 1: { min: 1, max: 3, top: 5 }, 2: { min: 2, max: 6, top: 7 }, 3: { min: 4, max: 10, top: 10 } };

// More: the two groups' sizes. Level 1 differs by a lot, level 2 by two, level 3 by one.
export const MORE_LEVELS = {
  1: { min: 1, max: 6, diffs: [3, 4, 5] },
  2: { min: 1, max: 7, diffs: [2] },
  3: { min: 2, max: 8, diffs: [1] },
};

export const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
