/* Interações diversas: barra de progresso, parallax do hero, scrollspy,
 * notas de preparo (métodos) e mapa sob demanda. */
(function () {
  "use strict";

  var progressBar = document.querySelector("[data-scroll-progress]");
  var heroImg = document.querySelector(".hero__media img");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var raf = 0;

  function frame() {
    raf = 0;
    var doc = document.documentElement;
    var y = window.scrollY || window.pageYOffset || 0;
    var max = doc.scrollHeight - window.innerHeight;

    if (progressBar) {
      var value = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = "scaleX(" + value.toFixed(3) + ")";
    }

    if (heroImg) {
      if (!reduced.matches && window.innerWidth >= 900) {
        var shift = Math.min(56, Math.max(0, y * 0.1));
        heroImg.style.setProperty("--parallax", shift.toFixed(1) + "px");
      } else {
        heroImg.style.removeProperty("--parallax");
      }
    }
  }

  function requestFrame() {
    if (!raf) raf = window.requestAnimationFrame(frame);
  }

  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame);
  frame();

  /* scrollspy leve na navegação principal */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav__link[href^='#']"));
  var targets = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && targets.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          var match = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("is-current", match);
          if (match) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    targets.forEach(function (target) { spy.observe(target); });
  }

  /* métodos: expandir/recolher notas de preparo */
  Array.prototype.forEach.call(document.querySelectorAll("[data-method-toggle]"), function (button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;
    button.addEventListener("click", function () {
      var isOpen = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isOpen));
      panel.hidden = isOpen;
    });
  });

  /* visite: mapa carregado sob demanda (ou aviso de endereço a confirmar) */
  var mapToggle = document.querySelector("[data-map-toggle]");
  var mapBox = document.querySelector("[data-map]");
  var mapNote = document.querySelector("[data-map-note]");
  if (mapToggle && mapBox) {
    mapToggle.addEventListener("click", function () {
      var config = (window.SITE_CONFIG && window.SITE_CONFIG.contact) || {};
      var url = String(config.mapEmbed || "").trim();
      if (url) {
        var iframe = document.createElement("iframe");
        iframe.src = url;
        iframe.title = "Mapa de localização — " + ((window.SITE_CONFIG && window.SITE_CONFIG.brand) || "Casa do Coado");
        iframe.loading = "lazy";
        iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
        mapBox.innerHTML = "";
        mapBox.appendChild(iframe);
        mapToggle.hidden = true;
        if (mapNote) mapNote.hidden = true;
      } else {
        if (mapNote) mapNote.hidden = false;
        mapToggle.textContent = "Endereço a confirmar";
        mapToggle.setAttribute("aria-expanded", "true");
      }
    });
  }
})();
