// Keyboard and mouse state. The drone flies with WASD or arrows, aims with the mouse,
// and fires while the mouse button or Space is held.
export function makeInput(canvas) {
  const keys = new Set();
  const state = {
    keys,
    mouseX: 480,
    mouseY: 200,
    firing: false,
    pressedRestart: false,
    pressedStart: false,
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keys.add(key);
    if (key === 'r') state.pressedRestart = true;
    if (key === 'enter' || key === ' ') state.pressedStart = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

  function trackMouse(event) {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }
  canvas.addEventListener('mousemove', trackMouse);
  canvas.addEventListener('mousedown', (event) => {
    trackMouse(event);
    state.firing = true;
    state.pressedStart = true;
  });
  window.addEventListener('mouseup', () => { state.firing = false; });

  function moveVector() {
    let x = 0;
    let y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length, active: x !== 0 || y !== 0 };
  }

  function wantsFire() {
    return state.firing || keys.has(' ');
  }

  function consumeStart() {
    const value = state.pressedStart;
    state.pressedStart = false;
    return value;
  }

  function consumeRestart() {
    const value = state.pressedRestart;
    state.pressedRestart = false;
    return value;
  }

  return { state, moveVector, wantsFire, consumeStart, consumeRestart };
}
