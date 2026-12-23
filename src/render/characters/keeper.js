import * as THREE from 'three';
import { Character } from './base.js';
const stub = (kind, h) => () => { const c = new Character(h); c.kind = kind; c.body.add(new THREE.Mesh(new THREE.BoxGeometry(h / 3, h, h / 3), new THREE.MeshStandardMaterial({ color: 0xaa8844 })).translateY(h / 2)); c.update = (dt, s = {}) => c.place(dt, s); return c; };
export const KEEPER_KINDS = { keeper: stub('keeper', 9), arm: stub('arm', 3), face: stub('face', 1.6) };
