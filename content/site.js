/* Casa do Coado — configuração do site
 * ---------------------------------------------------------------------------
 * Este arquivo guarda SOMENTE os dados configuráveis que o JavaScript usa em
 * tempo de execução. Textos, cardápio e seções ficam no index.html (para
 * funcionar sem JS e para SEO).
 *
 * Como personalizar:
 *  - contact.address / hours / phone / whatsapp / instagram: preencha e troque
 *    os blocos <span class="pending">[a confirmar]</span> no HTML.
 *  - contact.mapEmbed: cole a URL do iframe do mapa (ex.: OpenStreetMap ou
 *    Google Maps "incorporar mapa"). Enquanto estiver vazio, o botão "Carregar
 *    mapa" mostra o aviso de endereço a confirmar.
 *  - brand: nome exibido no iframe do mapa e em mensagens.
 *  - ticker.pxPerSecond: velocidade da faixa contínua (40–60 px/s).
 *  - journey.minWidth: largura mínima (px) para ativar o scrollytelling.
 */
window.SITE_CONFIG = {
  brand: "Casa do Coado",
  demo: true,
  contact: {
    address: "",
    hours: "",
    phone: "",
    whatsapp: "",
    instagram: "",
    mapEmbed: ""
  },
  ticker: { pxPerSecond: 50 },
  journey: { minWidth: 960 }
};
