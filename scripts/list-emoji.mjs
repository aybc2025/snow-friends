// Prints every emoji the app draws, one per line (source of truth: src/data/*.js).
import { WORDS, NAME_PIC } from '../src/data/words.js';
import { PIC } from '../src/data/pictures.js';
const set = new Set([...WORDS.map((w) => w.pic), ...Object.values(PIC), NAME_PIC]);
console.log(JSON.stringify([...set]));
