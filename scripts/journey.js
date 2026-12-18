/* Jornada do grão: scrollytelling com palco fixo (aprimoramento progressivo).
 * Sem JS, em telas estreitas ou com prefers-reduced-motion, os passos ficam
 * empilhados com suas próprias imagens — o HTML já é completo. */
(function () {
  "use strict";
  var root = document.querySelector("[data-journey]");
  if (!root) return;

  var stage = root.querySelector(".journey__stage");
  var steps = Array.prototype.slice.call(root.querySelectorAll(".journey__step"));
  if (!stage || !steps.length) return;

  var config = (window.SITE_CONFIG && window.SITE_CONFIG.journey) || {};
  var minWidth = config.minWidth || 960;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mq = window.matchMedia("(min-width: " + minWidth + "px)");

  var figures = [];
  var label = null;
  var bar = null;
  var active = -1;
  var enhanced = false;
  var raf = 0;

  function buildStage() {
    stage.innerHTML = "";

    figures = steps.map(function (step) {
      var source = step.querySelector("figure");
      if (!source) return null;
      var clone = source.cloneNode(true);
      clone.classList.add("journey__figure");
      clone.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call(clone.querySelectorAll("img"), function (img) {
        img.alt = "";
        img.setAttribute("loading", "lazy");
        img.setAttribute("decoding", "async");
        img.removeAttribute("fetchpriority");
      });
      stage.appendChild(clone);
      return clone;
    });

    var credit = document.createElement("span");
    credit.className = "journey__credit";
    credit.setAttribute("aria-hidden", "true");
    credit.textContent = "Fotos ilustrativas · Pexels";
    stage.appendChild(credit);

    var ui = document.createElement("div");
    ui.className = "journey__progress";
    ui.setAttribute("aria-hidden", "true");
    ui.innerHTML =
      '<span data-journey-label>Etapa 1 de ' + steps.length + "</span>" +
      '<span class="journey__bar"><span data-journey-bar></span></span>';
    stage.appendChild(ui);

    label = stage.querySelector("[data-journey-label]");
    bar = stage.querySelector("[data-journey-bar]");
  }

  function setActive(index) {
    if (index === active) return;
    active = index;
    figures.forEach(function (fig, i) {
      if (fig) fig.classList.toggle("is-active", i === index);
    });
    steps.forEach(function (step, i) {
      step.classList.toggle("is-active", i === index);
    });
    if (label) label.textContent = "Etapa " + (index + 1) + " de " + steps.length;
  }

  function update() {
    raf = 0;
    if (!enhanced) return;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var mid = vh * 0.5;

    var index = 0;
    for (var i = 0; i < steps.length; i++) {
      var rect = steps[i].getBoundingClientRect();
      if (rect.top + Math.min(rect.height, vh) * 0.45 <= mid) index = i;
    }
    setActive(index);

    if (bar) {
      var first = steps[0].getBoundingClientRect();
      var last = steps[steps.length - 1].getBoundingClientRect();
      var scrollY = window.scrollY || window.pageYOffset || 0;
      var startY = first.top + scrollY + first.height * 0.5;
      var endY = last.top + scrollY + last.height * 0.5;
      var current = scrollY + mid;
      var progress = endY > startY ? (current - startY) / (endY - startY) : 1;
      progress = Math.max(0, Math.min(1, progress));
      bar.style.transform = "scaleX(" + progress.toFixed(3) + ")";
    }
  }

  function onScroll() {
    if (!raf) raf = window.requestAnimationFrame(update);
  }

  function enhance() {
    if (enhanced) return;
    enhanced = true;
    buildStage();
    root.classList.add("journey--enhanced");
    active = -1;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  function teardown() {
    if (!enhanced) return;
    enhanced = false;
    root.classList.remove("journey--enhanced");
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    stage.innerHTML = "";
    figures = [];
    label = null;
    bar = null;
    active = -1;
    steps.forEach(function (step) { step.classList.remove("is-active"); });
  }

  function evaluate() {
    if (mq.matches && !reduced.matches) enhance();
    else teardown();
  }

  evaluate();
  [mq, reduced].forEach(function (m) {
    if (m.addEventListener) m.addEventListener("change", evaluate);
    else if (m.addListener) m.addListener(evaluate);
  });
})();
