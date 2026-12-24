// The Workshop and the Clock Tower. The tower's pieces are in works_tower.js, the film in works_film.js.
import tower from './works_tower.js';
import shop from './works_shop.js';
import train from './works_train.js';
import heart from './works_heart.js';
import { chinafaces } from './one_more.js';
export default {
  ...tower, ...shop, ...train, ...heart, chinafaces,
};
