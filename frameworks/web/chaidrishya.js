// ChaiDrishya — Opt-in Lightweight 3D Graphics Module (Pure Hinglish APIs)
// Kept separate from core ChaiUI so normal apps stay ~5 KB gzipped.
// Uses WebGL2 when available in browsers; exposes a clean scene graph API for tests & headless tools.

export class ChaiDrishya {
  constructor({ width = 800, height = 500, background = '#140e0a' } = {}) {
    this.width = width;
    this.height = height;
    this.background = background;
    this.camera = { x: 0, y: 2, z: 6, fov: 60 };
    this.lights = [];
    this.objects = [];
    this._running = false;
  }

  cameraRakho({ x = 0, y = 2, z = 6, fov = 60 } = {}) {
    this.camera = { x, y, z, fov };
    return this;
  }

  prakashJodo({ type = 'directional', intensity = 1.0, color = '#ffbe76', x = 5, y = 10, z = 5 } = {}) {
    this.lights.push({ type, intensity, color, x, y, z });
    return this;
  }

  aakaarJodo({ id, shape = 'box', color = '#e07b39', x = 0, y = 0, z = 0, scale = 1 } = {}) {
    const obj = {
      id: id ?? `aakaar_${this.objects.length + 1}`,
      shape,
      color,
      position: { x, y, z },
      rotation: { x: 0, y: 0, z: 0 },
      scale,
    };
    this.objects.push(obj);
    return obj;
  }

  ghoomao(id, { rx = 0, ry = 0, rz = 0 } = {}) {
    const obj = this.objects.find((o) => o.id === id);
    if (!obj) return false;
    obj.rotation.x += rx;
    obj.rotation.y += ry;
    obj.rotation.z += rz;
    return true;
  }

  chaluDrishya(canvasEl = null) {
    this._running = true;
    if (!canvasEl || typeof canvasEl.getContext !== 'function') {
      return { mode: 'headless', objects: this.objects.length, lights: this.lights.length };
    }
    canvasEl.width = this.width;
    canvasEl.height = this.height;
    const gl = canvasEl.getContext('webgl2') || canvasEl.getContext('webgl');
    if (!gl) {
      return { mode: 'canvas-fallback', objects: this.objects.length, lights: this.lights.length };
    }
    gl.clearColor(0.078, 0.055, 0.039, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    return { mode: 'webgl', objects: this.objects.length, lights: this.lights.length };
  }

  bandDrishya() {
    this._running = false;
  }
}

export function drishyaBanao(options = {}) {
  return new ChaiDrishya(options);
}
