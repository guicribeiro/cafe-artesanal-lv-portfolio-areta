/* Reveals editoriais repetíveis por IntersectionObserver.
 * - Entrada: revela quando o elemento cruza a margem interna do viewport
 *   (8% no topo e na base), tanto ao descer quanto ao subir.
 * - Saída: só volta ao estado inicial depois que o elemento sai por completo
 *   do viewport (sem transição, já fora da tela). Assim a próxima passagem
 *   dispara a animação de novo, sem piscar enquanto o elemento segue visível.
 * - Elementos com data-reveal="mask" são recortados por clip-path e podem não
 *   intersectar o viewport; por isso o contêiner pai é observado como sentinela
 *   e os filhos mascarados são revelados/limpos junto com ele. */
(function () {
  "use strict";
  var elements = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (!elements.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var reveal = function (el) {
    if (el.classList.contains("is-in")) return;
    el.classList.remove("is-out");
    el.classList.add("is-in");
  };

  var reset = function (el) {
    if (!el.classList.contains("is-in")) return;
    el.classList.add("is-out");   /* desliga a transição: estado inicial sem animar */
    el.classList.remove("is-in"); /* o elemento já está fora da tela */
  };

  var revealAll = function () { elements.forEach(reveal); };

  if (!("IntersectionObserver" in window)) {
    revealAll();
    return;
  }

  /* nó observado -> elementos que ele controla (ele mesmo e/ou máscaras filhas) */
  var targets = new WeakMap();
  var observed = [];
  var addTarget = function (node, el) {
    if (!targets.has(node)) {
      targets.set(node, []);
      observed.push(node);
    }
    targets.get(node).push(el);
  };
  elements.forEach(function (el) {
    var mask = el.getAttribute("data-reveal") === "mask";
    addTarget(mask ? (el.parentElement || el) : el, el);
  });

  var ioIn = new IntersectionObserver(function (entries) {
    if (reduce.matches) return; /* estado estático: nada a animar */
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      (targets.get(entry.target) || []).forEach(reveal);
    });
  }, { threshold: 0, rootMargin: "-8% 0px -8% 0px" });

  var ioOut = new IntersectionObserver(function (entries) {
    if (reduce.matches) return; /* estado estático: tudo permanece visível */
    entries.forEach(function (entry) {
      if (entry.isIntersecting) return;
      (targets.get(entry.target) || []).forEach(reset);
    });
  }, { threshold: 0 });

  observed.forEach(function (node) {
    ioIn.observe(node);
    ioOut.observe(node);
  });

  /* prefers-reduced-motion: estado estático, tudo visível e sem animação */
  if (reduce.matches) revealAll();
  var onReduceChange = function (event) {
    if (event.matches) {
      revealAll();
      return;
    }
    /* ao voltar a preferir movimento, limpa o que está fora da tela para
       que a próxima entrada volte a animar */
    elements.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) reset(el);
    });
  };
  if (reduce.addEventListener) reduce.addEventListener("change", onReduceChange);
  else if (reduce.addListener) reduce.addListener(onReduceChange);

  /* rede de segurança: algo que já esteja no viewport ao carregar ou depois
     de saltar para uma âncora, fora da margem interna de 8%, também é revelado */
  window.setTimeout(function () {
    elements.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      var rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.width === 0) return; /* painel de aba oculto: revela ao abrir */
      if (rect.top < window.innerHeight && rect.bottom > 0) reveal(el);
    });
  }, 150);
})();
