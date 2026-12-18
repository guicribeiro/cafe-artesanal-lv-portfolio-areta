/* Lightbox da galeria do ambiente: <dialog> nativo com foco preso, Esc,
 * setas do teclado, botões com rótulo e devolução de foco. */
(function () {
  "use strict";
  var dialog = document.getElementById("lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  var items = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (!items.length) return;

  var img = dialog.querySelector("img");
  var sourceAvif = dialog.querySelector('source[type="image/avif"]');
  var sourceWebp = dialog.querySelector('source[type="image/webp"]');
  var titleEl = dialog.querySelector("[data-lb-title]");
  var creditEl = dialog.querySelector("[data-lb-credit]");
  var countEl = dialog.querySelector("[data-lb-count]");
  var btnClose = dialog.querySelector("[data-lb-close]");
  var btnPrev = dialog.querySelector("[data-lb-prev]");
  var btnNext = dialog.querySelector("[data-lb-next]");
  var current = 0;
  var opener = null;

  function base(key, width) {
    return "assets/img/" + key + "/" + key + "-" + width;
  }

  function render(index) {
    current = ((index % items.length) + items.length) % items.length;
    var el = items[current];
    var key = el.getAttribute("data-img");
    var alt = el.getAttribute("data-alt") || "";
    var title = el.getAttribute("data-title") || "";
    var credit = el.getAttribute("data-credit") || "";

    if (sourceAvif) {
      sourceAvif.srcset = base(key, 768) + ".avif 768w, " + base(key, 1200) + ".avif 1200w";
      sourceAvif.sizes = "(min-width: 980px) 900px, 92vw";
    }
    if (sourceWebp) {
      sourceWebp.srcset = base(key, 768) + ".webp 768w, " + base(key, 1200) + ".webp 1200w";
      sourceWebp.sizes = "(min-width: 980px) 900px, 92vw";
    }
    img.srcset = base(key, 768) + ".jpg 768w, " + base(key, 1200) + ".jpg 1200w";
    img.sizes = "(min-width: 980px) 900px, 92vw";
    img.src = base(key, 1200) + ".jpg";
    img.alt = alt;
    img.width = 1200;
    img.height = 1500;

    if (titleEl) titleEl.textContent = title;
    if (creditEl) creditEl.textContent = credit;
    if (countEl) countEl.textContent = (current + 1) + " / " + items.length;
  }

  function open(index, trigger) {
    opener = trigger || document.activeElement;
    render(index);
    dialog.showModal();
    document.documentElement.classList.add("lightbox-open");
  }

  items.forEach(function (el, i) {
    el.addEventListener("click", function () { open(i, el); });
  });

  if (btnClose) btnClose.addEventListener("click", function () { dialog.close(); });
  if (btnPrev) btnPrev.addEventListener("click", function () { render(current - 1); });
  if (btnNext) btnNext.addEventListener("click", function () { render(current + 1); });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") { event.preventDefault(); render(current - 1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); render(current + 1); }
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("lightbox-open");
    if (opener && typeof opener.focus === "function") opener.focus();
  });
})();
