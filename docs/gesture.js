// Decide between turning the artwork and scrolling the page before changing state.
export function horizontalDrag(element, {start, move, end}) {
  let pointer;
  let x;
  let y;
  let horizontal;

  element.addEventListener("pointerdown", event => {
    if (pointer !== undefined || !event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    x = event.clientX;
    y = event.clientY;
    horizontal = false;
    element.setPointerCapture(pointer);
  });
  element.addEventListener("pointermove", event => {
    if (event.pointerId !== pointer) return;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (!horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        element.releasePointerCapture(pointer);
        pointer = undefined;
        return;
      }
      horizontal = true;
      element.classList.add("is-dragging");
      start?.();
    }
    move(dx);
  });
  function finish(event, cancelled) {
    if (event.pointerId !== pointer) return;
    pointer = undefined;
    element.classList.remove("is-dragging");
    if (horizontal) end(event.clientX - x, cancelled);
  }
  element.addEventListener("pointerup", event => finish(event, false));
  element.addEventListener("pointercancel", event => finish(event, true));
  element.addEventListener("lostpointercapture", event => finish(event, true));
}
