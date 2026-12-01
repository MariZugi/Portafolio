// Optional scroll tour; the embedded HTML always supports manual scrolling.
(() => {
  const frame = document.querySelector('#space-danta-system-preview');
  const toggle = document.querySelector('#design-system-tour');
  if (!frame || !toggle) return;
  let playing = false;
  let animation;
  let previousTime = null;
  let position = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function stop() {
    playing = false;
    cancelAnimationFrame(animation);
    previousTime = null;
    toggle.textContent = 'Play scroll tour';
    toggle.setAttribute('aria-pressed', 'false');
  }
  function step(time) {
    if (!playing) return;
    const viewport = frame.contentDocument?.scrollingElement;
    if (!viewport) { stop(); return; }
    if (previousTime !== null) position += Math.min(time - previousTime, 50) * 0.05;
    previousTime = time;
    viewport.scrollTop = position;
    if (position >= viewport.scrollHeight - viewport.clientHeight - 1) { stop(); return; }
    animation = requestAnimationFrame(step);
  }
  toggle.addEventListener('click', () => {
    if (playing) { stop(); return; }
    const viewport = frame.contentDocument?.scrollingElement;
    if (!viewport) return;
    if (viewport.scrollTop >= viewport.scrollHeight - viewport.clientHeight - 1) viewport.scrollTop = 0;
    position = viewport.scrollTop;
    playing = true;
    toggle.textContent = 'Pause scroll tour';
    toggle.setAttribute('aria-pressed', 'true');
    animation = requestAnimationFrame(step);
  });
  function ready() {
    stop();
    const content = frame.contentDocument;
    if (!content || !content.querySelector('.sheet')) return;
    toggle.hidden = motion.matches;
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((event) => {
      content.addEventListener(event, stop, { passive: true });
    });
  }
  frame.addEventListener('load', ready);
  ready();
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) stop();
  }).observe(frame);
  motion.addEventListener('change', () => { stop(); toggle.hidden = motion.matches; });
})();
