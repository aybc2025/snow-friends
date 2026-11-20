import { PIC } from './pictures.js';

// Pool of 12 pictures for Match cards.
export const MEMORY_ITEMS = ['snowman', 'penguin', 'fox', 'owl', 'bear', 'star', 'moon', 'apple', 'gift', 'glove', 'sled', 'snowflake']
  .map((id) => ({ id, pic: PIC[id] }));
