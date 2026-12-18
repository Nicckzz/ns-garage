/* NS Detailing — arruma a coluna de informação da marcação em cartões e acrescenta selos de confiança. */
(function () {
  var CHIPS = {
    pt: ['🚐 Vamos até si', '⚡ Marcação em 1 minuto', '🧴 Produtos profissionais', '💳 MB WAY e transferência'],
    en: ['🚐 We come to you', '⚡ Book in 1 minute', '🧴 Professional products', '💳 MB WAY and transfer'],
    es: ['🚐 Vamos a su casa', '⚡ Reserva en 1 minuto', '🧴 Productos profesionales', '💳 MB WAY y transferencia']
  };
  function lang() { var l = 'pt'; try { l = localStorage.getItem('nsLang') || 'pt'; } catch (e) {} return CHIPS[l] ? l : 'pt'; }
  function init() {
    var info = document.querySelector('#booking .booking-info');
    if (!info || info.dataset.ui) return; info.dataset.ui = '1';
    var kids = Array.prototype.slice.call(info.children);
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].tagName === 'H3') {
        var card = document.createElement('div'); card.className = 'info-card';
        info.insertBefore(card, kids[i]); card.appendChild(kids[i]);
        if (kids[i + 1] && kids[i + 1].tagName === 'P') { card.appendChild(kids[i + 1]); i++; }
      }
    }
    var chips = document.createElement('div'); chips.className = 'info-chips';
    info.insertBefore(chips, info.firstChild);
    var last = '';
    function draw() { var l = lang(); if (l === last) return; last = l; chips.innerHTML = CHIPS[l].map(function (c) { return '<span class="info-chip">' + c + '</span>'; }).join(''); }
    draw(); setInterval(draw, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
