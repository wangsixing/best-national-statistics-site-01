// NationLens bootstrap — route on load and on hash change, redraw charts
// when the window resizes so canvas stays sharp at any width.
(function () {
  function onResize() {
    if (Views._redraw) Views._redraw();
  }
  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(onResize, 150);
  });
  window.addEventListener('hashchange', Views.route);
  Views.route();
})();
