// Keyboard + mouse for Petalfall. Arrow keys and A/D steer the moth;
// the mouse steers it too (it glides toward the pointer). Space, Enter
// and click are "confirm" actions: start, restart, resume. Edge-triggered
// presses are collected per frame and cleared by the loop, so holding a
// key never double-fires a menu action.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouseX = null;
    this.mouseSeen = false;
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'arrowleft' || k === 'arrowright' || k === 'arrowup' || k === 'arrowdown') e.preventDefault();
      if (!e.repeat) this.pressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - r.left) / r.width) * 1280;
      this.mouseSeen = true;
    });
    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.pressed.add('click');
      const r = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - r.left) / r.width) * 1280;
      this.mouseSeen = true;
    });
  }

  left() {
    return this.keys.has('arrowleft') || this.keys.has('a');
  }

  right() {
    return this.keys.has('arrowright') || this.keys.has('d');
  }

  // True once per physical press; consumed so menus don't repeat.
  confirm() {
    return this.consume(' ') || this.consume('enter') || this.consume('click');
  }

  consume(name) {
    if (this.pressed.has(name)) {
      this.pressed.delete(name);
      return true;
    }
    return false;
  }

  endFrame() {
    this.pressed.clear();
  }
}
