/* NS Detailing — aviso de vagas + código de ano novo.
   - A roleta de Natal foi retirada.
   - Mostra um aviso na secção de marcação (#booking): vagas ocupadas até fevereiro;
     a partir de fevereiro, o código NEW YEAR 2027 dá 20% em qualquer serviço.
   - window.NSPromo é usado pelo formulário de marcação para validar cupões. */
(function () {
  var COUPONS = { NS15: { pct: 15 }, NEWYEAR2027: { pct: 20 } };
  function norm(c) { var u = String(c || '').trim().toUpperCase(); var n = u.replace(/[^A-Z0-9]/g, ''); return n === 'NEWYEAR2027' ? n : u; }

  window.NSPromo = {
    code: 'NS15', pct: 15,
    active: function () { return true; },
    info: function (c) { return COUPONS[norm(c)] || null; },
    isValid: function (c) { return !!COUPONS[norm(c)]; },
    check: function (c) {
      var i = COUPONS[norm(c)];
      return Promise.resolve(i ? { ok: true, pct: i.pct } : { ok: false, reason: 'bad' });
    },
    savedPhone: function () { return ''; },
    giftLabel: function () { return ''; },
    freeLabel: function () { return ''; },
    markUsed: function () {}
  };

  var TXT = {
    pt: { t: 'Vagas todas ocupadas até fevereiro', s: 'Para marcações <b>a partir de fevereiro</b>, use o código <b class="nsb-code">NEW YEAR 2027</b> e ganhe <b>20% de desconto em qualquer serviço</b>.', use: 'Usar código' },
    en: { t: 'Fully booked until February', s: 'For bookings <b>from February</b>, use the code <b class="nsb-code">NEW YEAR 2027</b> and get <b>20% off any service</b>.', use: 'Use code' },
    es: { t: 'Agenda completa hasta febrero', s: 'Para reservas <b>a partir de febrero</b>, use el código <b class="nsb-code">NEW YEAR 2027</b> y obtenga <b>20% de descuento en cualquier servicio</b>.', use: 'Usar código' }
  };
  function lang() { var l = 'pt'; try { l = localStorage.getItem('nsLang') || 'pt'; } catch (e) {} return TXT[l] ? l : 'pt'; }

  var css = '.nsb{max-width:1100px;margin:0 auto 24px;padding:18px 22px;border-radius:14px;border:1px solid rgba(168,85,247,.5);' +
    'background:radial-gradient(120% 160% at 0% 0%,rgba(124,58,237,.28),rgba(20,20,22,.96) 60%),#141416;display:flex;align-items:center;gap:18px;flex-wrap:wrap;font-family:"DM Sans",sans-serif;color:#fff}' +
    '.nsb-ic{font-size:2rem}.nsb-txt{flex:1;min-width:220px}' +
    '.nsb-t{font-family:"Bebas Neue",sans-serif;font-size:1.7rem;letter-spacing:1px;line-height:1.1;margin:0 0 4px}' +
    '.nsb-s{font-size:.95rem;color:#d4d4d8;line-height:1.5;margin:0}.nsb-code{color:#fbbf24;letter-spacing:1px;white-space:nowrap}' +
    '.nsb-btn{border:0;border-radius:10px;background:#fff;color:#0d0d0d;font:700 .92rem "DM Sans",sans-serif;padding:11px 20px;cursor:pointer}' +
    '@media(max-width:640px){.nsb{padding:16px;text-align:center;justify-content:center}.nsb-t{font-size:1.45rem}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function render(el) {
    var x = TXT[lang()], inBooking = typeof window.applyCoupon === 'function';
    el.innerHTML = '<div class="nsb-ic">📅</div><div class="nsb-txt"><div class="nsb-t">' + x.t + '</div><p class="nsb-s">' + x.s + '</p></div>' +
      (inBooking ? '<button type="button" class="nsb-btn">' + x.use + '</button>' : '');
    var b = el.querySelector('.nsb-btn');
    if (b) b.onclick = function () {
      var inp = document.getElementById('coupon-input'); if (!inp) return;
      inp.value = 'NEWYEAR2027'; try { window.applyCoupon(); } catch (e) {}
      inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  }
  function init() {
    var sec = document.getElementById('booking'); if (!sec) return;
    var anchor = sec.querySelector('.booking-container'); if (!anchor) return;
    var el = document.createElement('div'); el.className = 'nsb'; el.id = 'vagas';
    anchor.parentNode.insertBefore(el, anchor);
    render(el);
    var last = lang();
    setInterval(function () { var l = lang(); if (l !== last) { last = l; render(el); } }, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
