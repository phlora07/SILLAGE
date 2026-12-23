// Measure only frames actually submitted during continuous movement.
// Leave the renderer idle when the page is still.
export function frameBudget(renderer, canvas, software) {
  const meter =
    new URLSearchParams(location.search).get("fps") === "1"
      ? document.createElement("output")
      : null;
  if (meter) {
    meter.style.cssText =
      "position:absolute;right:12px;top:12px;background:#075963;color:white;padding:7px 12px;font:13px monospace;pointer-events:none;z-index:5";
    meter.textContent = "Прокрутите страницу";
    canvas.parentElement.append(meter);
  }
  let w,
    h,
    last = 0,
    frames = 0,
    elapsed = 0,
    timeout;
  function reset() {
    last = frames = elapsed = 0;
  }
  function resize(width, height) {
    if (w === width && h === height) return;
    w = width;
    h = height;
    const ratio = Math.min(
      devicePixelRatio,
      software ? 0.8 : innerWidth < 750 ? 1.35 : 1.6,
    );
    renderer.setDrawingBufferSize(w, h, ratio);
    reset();
  }
  function sample(now) {
    if (!meter) return;
    const dt = now - last;
    if (!last || dt > 200) {
      reset();
      last = now;
      return;
    }
    last = now;
    elapsed += dt;
    frames++;
    if (elapsed >= 500) {
      if (meter) {
        meter.textContent = Math.round((1000 * frames) / elapsed) + " FPS";
        clearTimeout(timeout);
        timeout = setTimeout(
          () => (meter.textContent = "Прокрутите страницу"),
          1800,
        );
      }
      elapsed = frames = 0;
    }
  }
  return {
    resize,
    sample,
    dispose() {
      clearTimeout(timeout);
      meter?.remove();
    },
  };
}
