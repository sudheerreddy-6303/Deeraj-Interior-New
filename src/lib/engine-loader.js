// Loads the 3D engine (three.js) once, on demand (Dec 2026 speed fix). Every caller shares the same download.
let engine = null;
export function loadEngine() {
  if (!engine) engine = import('../three/engine.js');
  return engine;
}
