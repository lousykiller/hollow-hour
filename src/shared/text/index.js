// Collects text tables. Each table: { id: { who?, text } }. Add yours to TABLES.
const TABLES = [];
export const get = id => { for (const t of TABLES) if (t[id]) return t[id]; return null; };
export const register = t => { TABLES.push(t); };
