/* Cardápio: abas acessíveis (roving tabindex, setas, Home/End) e indicador deslizante.
 * Sem JS, o CSS mostra todos os painéis com seus títulos e esconde a barra de abas. */
(function () {
  "use strict";
  var menu = document.querySelector("[data-menu]");
  if (!menu) return;

  var tabs = Array.prototype.slice.call(menu.querySelectorAll('[role="tab"]'));
  var indicator = menu.querySelector(".tabs__indicator");
  if (!tabs.length) return;

  var panels = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  });

  menu.classList.add("menu--enhanced");

  function placeIndicator() {
    if (!indicator) return;
    var current = tabs.filter(function (tab) {
      return tab.getAttribute("aria-selected") === "true";
    })[0];
    if (!current) return;
    indicator.style.width = current.offsetWidth + "px";
    indicator.style.transform = "translateX(" + current.offsetLeft + "px)";
  }

  function select(index, moveFocus) {
    var total = tabs.length;
    index = ((index % total) + total) % total;
    tabs.forEach(function (tab, i) {
      var selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (panels[i]) panels[i].classList.toggle("is-active", selected);
    });
    placeIndicator();
    if (moveFocus) tabs[index].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(i, false); });
    tab.addEventListener("keydown", function (event) {
      var key = event.key;
      if (key === "ArrowRight") { event.preventDefault(); select(i + 1, true); }
      else if (key === "ArrowLeft") { event.preventDefault(); select(i - 1, true); }
      else if (key === "Home") { event.preventDefault(); select(0, true); }
      else if (key === "End") { event.preventDefault(); select(tabs.length - 1, true); }
    });
  });

  select(0, false);
  window.addEventListener("resize", placeIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicator);
})();
