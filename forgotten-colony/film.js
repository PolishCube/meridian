import { createFilm } from '../shared/film.js';
import lines from './shots.js';

const scenes = [
  ['Aster orbit', 'orbit'],
  ['Relay Hut  /  Distress call', 'relay'],
  ['School Lift  /  Recording', 'lift'],
  ['Seven years underground', 'tree'],
  ['Landing Pad  /  Aster', 'approach']
];
const shots = lines.map(([who, line], i) => [scenes[i][0], who, line, scenes[i][1]]);
export const { startFilm, filmAction } = createFilm(shots, 'The Forgotten Colony', 'Land on Aster');
