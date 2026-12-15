/* Entrance screen: show the identity immediately and enter on a gesture. */
(function () {
  'use strict';
  var gate = document.getElementById('gate');
  var skip = document.getElementById('skipLink');
  if (!gate) return;
  var canvas = document.getElementById('poly');
  var globe = null;
  if (canvas && window.PolygonGate) {
    try {
      globe = window.PolygonGate.create(canvas, {
        detail: window.innerWidth < 560 ? 1 : 2,
        reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        startAngle: -0.55
      });
      globe.setProgress(1);
      globe.setComplete(1);
      window.addEventListener('resize', function () { globe.resize(); }, { passive: true });
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.addEventListener('pointermove', function (e) {
          globe.setPointer((e.clientX / window.innerWidth) * 2 - 1,
                           (e.clientY / window.innerHeight) * 2 - 1);
        }, { passive: true });
      }
    } catch (err) {
      console.warn('[entrance] Globe unavailable:', err);
    }
  }
  var leaving = false;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function enter() {
    if (leaving) return;
    leaving = true;
    gate.classList.add('is-leaving');
    var duration = reduceMotion ? 520 : 1060;
    var start = performance.now();
    function animateExit(now) {
      var progress = Math.min(1, (now - start) / duration);
      var eased = reduceMotion ? progress : progress * progress * (3 - 2 * progress);
      if (globe) globe.setExit(eased);
      if (progress < 1) requestAnimationFrame(animateExit);
    }
    requestAnimationFrame(animateExit);
    setTimeout(function () { window.location.href = 'portfolio.html'; }, duration);
  }

  var wheel = 0;
  document.addEventListener('wheel', function (e) {
    if (e.deltaY < 0) { wheel = 0; return; }
    wheel += Math.max(1, e.deltaY);
    if (wheel > 18) enter();
  }, { passive: true });

  var touchX = null, touchY = null;
  window.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { touchY = null; return; }
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (touchY === null || !e.touches.length) return;
    var dy = touchY - e.touches[0].clientY;
    var dx = Math.abs(touchX - e.touches[0].clientX);
    if (dy > 46 && dy > dx) { touchY = null; enter(); }
  }, { passive: true });
  window.addEventListener('touchend', function () { touchY = null; }, { passive: true });

  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || document.activeElement === skip) return;
    if (['Enter', ' ', 'Spacebar', 'ArrowDown', 'PageDown'].indexOf(e.key) !== -1) {
      e.preventDefault();
      enter();
    }
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { leaving = false; gate.classList.remove('is-leaving'); if (globe) globe.setExit(0); }
  });
})();
