import { createFilm } from '../shared/film.js';

const shots = [
  ['Moon Pier  /  Aster', 'Nia', 'Our pear tree had its first flowers. That night Grandad took me to the ice to see the stars under our feet.', 'moon'],
  ['Listening Post', 'Tess', 'Listen, Nia. A call through the ice. One short sound, then a long one. A faint voice calls back.', 'post'],
  ['Below the ice', 'Nia', 'A glass whale calf. She can hear her mother, but the shifting ice has separated them.', 'calf'],
  ['Meridian  /  Rescue team', 'Pip', 'Let’s guide her home. Each machine has two settings, x and y. Find two numbers that work in both rows.', 'expedition']
];
export const { startFilm, filmAction } = createFilm(shots, 'The Glass Sea', 'To the pier', 8300);
