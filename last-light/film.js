import { createFilm } from '../shared/film.js';

const shots = [
  ['Heading home', 'Pip', 'Survey complete. We’re on course for home. We might even make it back for breakfast.', 'orbit'],
  ['Lookout  /  Sudden stop', 'Mike', 'Rae, the engines just cut out. I’m trapped in the Lookout. The door won’t open.', 'lookout'],
  ['Galley  /  Pilot', 'Rae', 'That’s my brother on the radio. Please get that door open. I’ll steer from here.', 'galley'],
  ['Lookout  /  Window', 'Mike', 'Wait. I tapped twice on the glass. That light out there blinked twice in reply.', 'contact'],
  ['Docking Bay  /  Door', 'Pip', 'See the toolkit near the floor? Take the red tool. We’ll use it to open the cover on the door crank.', 'docking-bay-closed']
];
export const { startFilm, filmAction } = createFilm(shots, 'The Last Light', 'Start rescue');
