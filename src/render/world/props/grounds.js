// The grounds: yard, glasshouse, maze. See grounds_*.js for the pieces.
import yard from './grounds_yard.js';
import life from './grounds_life.js';
import glass from './grounds_glass.js';
import maze from './grounds_maze.js';
import giants from './grounds_giants.js';
import door from './grounds_door.js';
import welcome from './grounds_welcome.js';
export default { ...yard, ...life, ...welcome, ...glass, ...maze, ...giants, ...door };
