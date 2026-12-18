/* Ticker contínuo: duração proporcional à largura do ciclo (px/s),
 * botão de pausar/retomar (WCAG 2.2.2) e estático em prefers-reduced-motion. */
(function () {
  "use strict";
  var ticker = document.querySelector("[data-ticker]");
  if (!ticker) return;

  var track = ticker.querySelector(".ticker__track");
  var group = ticker.querySelector(".ticker__group");
  var toggle = ticker.querySelector("[data-ticker-toggle]");
  if (!track || !group) return;

  var config = (window.SITE_CONFIG && window.SITE_CONFIG.ticker) || {};
  var speed = Number(config.pxPerSecond) || 50;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var resizeTimer = 0;

  function setDuration() {
    if (reduced.matches) return;
    var width = group.getBoundingClientRect().width;
    if (width > 0) {
      var seconds = Math.max(8, width / speed);
      track.style.setProperty("--ticker-duration", seconds.toFixed(1) + "s");
    }
  }

  function setPaused(paused) {
    ticker.classList.toggle("is-paused", paused);
    if (!toggle) return;
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute("aria-label", paused ? "Retomar faixa de curiosidades" : "Pausar faixa de curiosidades");
    var text = toggle.querySelector("[data-ticker-label]");
    if (text) text.textContent = paused ? "Retomar" : "Pausar";
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setPaused(!ticker.classList.contains("is-paused"));
    });
  }

  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(setDuration, 150);
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setDuration);
  if (reduced.addEventListener) {
    reduced.addEventListener("change", function () {
      setPaused(false);
      setDuration();
    });
  }

  setPaused(false);
  setDuration();
})();
