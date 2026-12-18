/* NS Detailing — Roleta de Natal.
   - Aparece na secção de marcação (#booking) para todos os visitantes; nas outras páginas há um botão flutuante.
   - Cada visitante gira uma vez (o prémio fica guardado no navegador).
   - Descontos (-5% a -50%) são aplicados sozinhos no valor final da marcação.
   - Limpeza básica/detalhada grátis: para receber, a pessoa tem de indicar um amigo ou familiar que feche um serviço.
     Mostra um código único e um botão para falar no WhatsApp.
   As páginas de marcação usam window.NSPromo para validar cupões. */
(function () {
  var WA = '351912881521';
  var VALID_UNTIL = '29/12';
  var COUPONS = {
    NS15: { pct: 15 },
    NATAL5: { pct: 5 }, NATAL10: { pct: 10 }, NATAL15: { pct: 15 }, NATAL20: { pct: 20 },
    NATAL25: { pct: 25 }, NATAL30: { pct: 30 }, NATAL40: { pct: 40 }, NATAL50: { pct: 50 },
    // prémios da versão anterior (presente), continuam válidos
    NATALPNEU: { pct: 15, gift: 'tire' }, NATALAMB: { pct: 15, gift: 'fresh' }
  };
  // fatias da roleta, pela ordem em que aparecem; w = probabilidade (soma 100)
  var SLICES = [
    { id: 'NATAL5',  pct: 5,  w: 8 },
    { id: 'FREE_DET', free: 'det', w: 8 },
    { id: 'NATAL20', pct: 20, w: 16 },
    { id: 'NATAL10', pct: 10, w: 14 },
    { id: 'NATAL50', pct: 50, w: 1 },
    { id: 'NATAL15', pct: 15, w: 22 },
    { id: 'FREE_BAS', free: 'bas', w: 12 },
    { id: 'NATAL30', pct: 30, w: 6 },
    { id: 'NATAL25', pct: 25, w: 10 },
    { id: 'NATAL40', pct: 40, w: 3 }
  ];
  var COLORS = ['#7c3aed', '#14141a', '#b91c1c', '#14141a', '#d97706', '#14141a', '#15803d', '#14141a', '#7c3aed', '#14141a'];
  var KEY = 'nsWheelXmas26';

  var TXT = {
    pt: {
      eyebrow: '🎄 ROLETA DE NATAL', title: 'Gire a roleta e ganhe o seu prémio',
      sub: 'Descontos até <b>-50%</b> ou uma <b>limpeza grátis</b>. Uma tentativa por pessoa.',
      spin: 'GIRAR', spinBtn: 'Girar a roleta', spinning: 'A girar…',
      won: 'Parabéns! Ganhou:', disc: function (p) { return '-' + p + '% na sua limpeza'; },
      applied: 'Já está aplicado no valor final da sua marcação. Válido para serviços até ' + VALID_UNTIL + '.',
      freeT: { det: 'Uma limpeza detalhada GRÁTIS', bas: 'Uma limpeza básica GRÁTIS' },
      freeHow: 'Para receber o seu prémio, <b>indique um amigo ou familiar</b> que marque e faça um serviço connosco até ' + VALID_UNTIL + '. Assim que o serviço dele estiver feito, a sua limpeza grátis fica garantida.',
      code: 'O seu código:', wa: 'Indicar no WhatsApp',
      waMsg: function (prize, code) { return 'Olá NS Detailing! Ganhei "' + prize + '" na Roleta de Natal (código ' + code + '). Quero indicar: '; },
      book: 'Marcar agora', float: 'Roleta de Natal: gire e ganhe', floatWon: 'O seu prémio:',
      g: { tire: 'Brilho de pneus', fresh: 'Ambientador' }, free: 'Grátis',
      lab: { det: 'DETALHADA\nGRÁTIS', bas: 'BÁSICA\nGRÁTIS' }
    },
    en: {
      eyebrow: '🎄 CHRISTMAS WHEEL', title: 'Spin the wheel and win your prize',
      sub: 'Up to <b>50% off</b> or a <b>free cleaning</b>. One spin per person.',
      spin: 'SPIN', spinBtn: 'Spin the wheel', spinning: 'Spinning…',
      won: 'Congratulations! You won:', disc: function (p) { return p + '% off your cleaning'; },
      applied: 'It is already applied to your booking total. Valid for services until ' + VALID_UNTIL + '.',
      freeT: { det: 'A FREE detailed cleaning', bas: 'A FREE basic cleaning' },
      freeHow: 'To claim it, <b>refer a friend or family member</b> who books and completes a service with us by ' + VALID_UNTIL + '. Once their service is done, your free cleaning is guaranteed.',
      code: 'Your code:', wa: 'Refer on WhatsApp',
      waMsg: function (prize, code) { return 'Hi NS Detailing! I won "' + prize + '" on the Christmas Wheel (code ' + code + '). I want to refer: '; },
      book: 'Book now', float: 'Christmas Wheel: spin & win', floatWon: 'Your prize:',
      g: { tire: 'Tyre shine', fresh: 'Air freshener' }, free: 'Free',
      lab: { det: 'DETAILED\nFREE', bas: 'BASIC\nFREE' }
    },
    es: {
      eyebrow: '🎄 RULETA DE NAVIDAD', title: 'Gire la ruleta y gane su premio',
      sub: 'Descuentos de hasta <b>-50%</b> o una <b>limpieza gratis</b>. Un intento por persona.',
      spin: 'GIRAR', spinBtn: 'Girar la ruleta', spinning: 'Girando…',
      won: '¡Enhorabuena! Ha ganado:', disc: function (p) { return '-' + p + '% en su limpieza'; },
      applied: 'Ya está aplicado en el total de su reserva. Válido para servicios hasta el ' + VALID_UNTIL + '.',
      freeT: { det: 'Una limpieza detallada GRATIS', bas: 'Una limpieza básica GRATIS' },
      freeHow: 'Para recibirlo, <b>recomiende a un amigo o familiar</b> que reserve y haga un servicio con nosotros hasta el ' + VALID_UNTIL + '. En cuanto su servicio esté hecho, su limpieza gratis queda garantizada.',
      code: 'Su código:', wa: 'Recomendar por WhatsApp',
      waMsg: function (prize, code) { return '¡Hola NS Detailing! Gané "' + prize + '" en la Ruleta de Navidad (código ' + code + '). Quiero recomendar a: '; },
      book: 'Reservar ahora', float: 'Ruleta de Navidad: gire y gane', floatWon: 'Su premio:',
      g: { tire: 'Brillo de neumáticos', fresh: 'Ambientador' }, free: 'Gratis',
      lab: { det: 'DETALLADA\nGRATIS', bas: 'BÁSICA\nGRATIS' }
    }
  };
  function lang() { var l = 'pt'; try { l = localStorage.getItem('nsLang') || 'pt'; } catch (e) {} return TXT[l] ? l : 'pt'; }
  function t() { return TXT[lang()]; }

  function sliceById(id) { for (var i = 0; i < SLICES.length; i++) if (SLICES[i].id === id) return i; return -1; }
  function getState() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && sliceById(s.id) >= 0 ? s : null; } catch (e) { return null; } }
  function setState(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function draw() {
    var r = Math.random() * 100, acc = 0;
    for (var i = 0; i < SLICES.length; i++) { acc += SLICES[i].w; if (r < acc) return i; }
    return sliceById('NATAL15');
  }
  function newCode(kind) {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
    return (kind === 'det' ? 'NATAL-DET-' : 'NATAL-BAS-') + s;
  }
  function prizeText(s) {
    var x = t(), sl = SLICES[sliceById(s.id)];
    return sl.free ? x.freeT[sl.free] : x.disc(sl.pct);
  }

  // ---------- API usada pelo formulário de marcação ----------
  window.NSPromo = {
    code: 'NS15', pct: 15,
    active: function () { return true; },
    info: function (c) { return COUPONS[String(c || '').trim().toUpperCase()] || null; },
    isValid: function (c) { return !!COUPONS[String(c || '').trim().toUpperCase()]; },
    giftLabel: function (c) { var i = COUPONS[c]; return i && i.gift ? t().g[i.gift] : ''; },
    freeLabel: function () { return t().free; },
    markUsed: function () {}
  };

  // ---------- estilos ----------
  var css = '' +
    '.nsw-card{position:relative;overflow:hidden;max-width:1100px;margin:0 auto 32px;border-radius:18px;border:1px solid rgba(168,85,247,.45);' +
    'background:radial-gradient(120% 140% at 0% 0%,rgba(124,58,237,.28),rgba(20,20,22,.96) 55%),#141416;padding:26px 30px;display:flex;align-items:center;gap:34px;font-family:"DM Sans",sans-serif;color:#fff}' +
    '.nsw-snow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20% 30%,rgba(255,255,255,.35) 50%,transparent 51%),radial-gradient(1.5px 1.5px at 70% 20%,rgba(255,255,255,.3) 50%,transparent 51%),radial-gradient(2px 2px at 85% 70%,rgba(255,255,255,.25) 50%,transparent 51%),radial-gradient(1.5px 1.5px at 40% 85%,rgba(255,255,255,.25) 50%,transparent 51%),radial-gradient(1.5px 1.5px at 55% 45%,rgba(255,255,255,.2) 50%,transparent 51%)}' +
    '.nsw-wheelwrap{position:relative;flex:0 0 280px;width:280px;height:280px}' +
    '.nsw-wheel{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 6px #fbbf24,0 0 0 9px #7c3aed,0 12px 40px rgba(124,58,237,.5);transition:transform 4.8s cubic-bezier(.12,.8,.12,1)}' +
    '.nsw-pointer{position:absolute;top:-14px;left:50%;margin-left:-14px;width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:28px solid #fbbf24;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5));z-index:3}' +
    '.nsw-hub{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;border:4px solid #fbbf24;background:#fff;color:#5b21b6;' +
    'font:800 .95rem "DM Sans",sans-serif;letter-spacing:1px;cursor:pointer;z-index:3;box-shadow:0 4px 14px rgba(0,0,0,.45)}' +
    '.nsw-hub:disabled{cursor:default;opacity:.95}' +
    '.nsw-txt{position:relative;flex:1;min-width:0}' +
    '.nsw-eyebrow{font-size:.72rem;letter-spacing:2.5px;font-weight:700;color:#c4b5fd;margin-bottom:6px}' +
    '.nsw-title{font-family:"Bebas Neue",sans-serif;font-size:2.2rem;letter-spacing:1px;line-height:1.05;margin:0 0 6px}' +
    '.nsw-sub{font-size:.95rem;color:#d4d4d8;line-height:1.55;margin:0 0 14px}' +
    '.nsw-btn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:10px;background:#fff;color:#0d0d0d;font:700 .95rem "DM Sans",sans-serif;padding:12px 22px;cursor:pointer;text-decoration:none}' +
    '.nsw-btn.wa{background:#25d366;color:#fff}' +
    '.nsw-prize{font-family:"Bebas Neue",sans-serif;font-size:2.5rem;letter-spacing:1px;line-height:1;color:#c084fc;margin:2px 0 10px}' +
    '.nsw-code{display:inline-block;font-family:"Bebas Neue",sans-serif;font-size:1.5rem;letter-spacing:3px;border:2px dashed #a855f7;border-radius:8px;padding:4px 14px 2px;margin:0 0 14px;background:rgba(124,58,237,.15)}' +
    '.nsw-conf{position:absolute;width:8px;height:12px;top:45%;left:150px;z-index:6;border-radius:2px;pointer-events:none;animation:nswConf 1.3s ease-out forwards}' +
    '@keyframes nswConf{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}' +
    '.nsw-float{position:fixed;left:20px;bottom:28px;z-index:998;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:30px;background:linear-gradient(135deg,#7c3aed,#5b21b6);' +
    'color:#fff;font:700 .88rem "DM Sans",sans-serif;text-decoration:none;box-shadow:0 6px 24px rgba(124,58,237,.5);animation:nswBob 2.4s ease-in-out infinite;max-width:calc(100% - 110px)}' +
    '@keyframes nswBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
    '@media(max-width:640px){.nsw-card{flex-direction:column;text-align:center;padding:26px 18px;gap:18px}.nsw-wheelwrap{flex-basis:auto;width:260px;height:260px}.nsw-title{font-size:1.85rem}.nsw-prize{font-size:2.1rem}.nsw-float{left:14px;bottom:22px;font-size:.8rem;padding:11px 14px}.nsw-conf{left:50%}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- desenho da roleta (SVG) ----------
  function wheelSVG() {
    var x = t(), n = SLICES.length, R = 140, c = 140, seg = 360 / n, out = '';
    for (var i = 0; i < n; i++) {
      var a0 = (i * seg - 90) * Math.PI / 180, a1 = ((i + 1) * seg - 90) * Math.PI / 180;
      var p0 = [c + R * Math.cos(a0), c + R * Math.sin(a0)], p1 = [c + R * Math.cos(a1), c + R * Math.sin(a1)];
      out += '<path d="M' + c + ',' + c + ' L' + p0[0].toFixed(2) + ',' + p0[1].toFixed(2) + ' A' + R + ',' + R + ' 0 0,1 ' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2) + ' Z" fill="' + COLORS[i] + '" stroke="#fbbf24" stroke-width="1.5"/>';
      var mid = i * seg + seg / 2, sl = SLICES[i];
      var g = '<g transform="rotate(' + mid + ' ' + c + ' ' + c + ')">';
      if (sl.free) {
        var lines = x.lab[sl.free].split('\n');
        g += '<text x="' + c + '" y="' + (c - 98) + '" text-anchor="middle" fill="#fff" font-family="Bebas Neue, DM Sans, sans-serif" font-size="13.5" letter-spacing=".3">' + lines[0] + '</text>' +
             '<text x="' + c + '" y="' + (c - 83) + '" text-anchor="middle" fill="#fde68a" font-family="Bebas Neue, DM Sans, sans-serif" font-size="13.5">' + lines[1] + '</text>';
      } else {
        g += '<text x="' + c + '" y="' + (c - 92) + '" text-anchor="middle" fill="#fff" font-family="Bebas Neue, DM Sans, sans-serif" font-size="' + (sl.pct >= 40 ? 27 : 24) + '">-' + sl.pct + '%</text>';
      }
      out += g + '</g>';
    }
    return '<svg class="nsw-wheel" viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg">' + out +
      '<circle cx="140" cy="140" r="139" fill="none" stroke="#fbbf24" stroke-width="2"/></svg>';
  }
  function angleFor(i, jitter) {
    var seg = 360 / SLICES.length;
    // a fatia i fica centrada debaixo do ponteiro (topo)
    return 360 - (i * seg + seg / 2) + (jitter || 0);
  }

  // ---------- aplicar no formulário ----------
  function applyToForm(code) {
    var inp = document.getElementById('coupon-input');
    if (!inp || typeof window.applyCoupon !== 'function') return;
    inp.value = code;
    try { window.applyCoupon(); } catch (e) {}
  }

  function confetti(card) {
    var cols = ['#a855f7', '#fbbf24', '#ffffff', '#22c55e', '#ef4444', '#7c3aed'];
    for (var i = 0; i < 34; i++) {
      var el = document.createElement('i'); el.className = 'nsw-conf';
      el.style.background = cols[i % cols.length];
      el.style.setProperty('--x', (Math.random() * 320 - 160) + 'px');
      el.style.setProperty('--y', (Math.random() * -200 - 20) + 'px');
      el.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      el.style.animationDelay = (Math.random() * 0.2) + 's';
      card.appendChild(el);
      (function (e) { setTimeout(function () { e.remove(); }, 1700); })(el);
    }
  }

  function resultHTML(s) {
    var x = t(), sl = SLICES[sliceById(s.id)], inBooking = !!document.getElementById('booking-form');
    var h = '<div class="nsw-eyebrow">' + x.eyebrow + '</div><div class="nsw-sub" style="margin:0 0 2px">' + x.won + '</div>' +
      '<div class="nsw-prize">' + prizeText(s) + '</div>';
    if (sl.free) {
      var msg = encodeURIComponent(x.waMsg(prizeText(s), s.code));
      h += '<p class="nsw-sub">' + x.freeHow + '</p><div>' + x.code + '</div><div class="nsw-code">' + s.code + '</div><br>' +
        '<a class="nsw-btn wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + msg + '">💬 ' + x.wa + '</a>';
    } else {
      h += '<p class="nsw-sub">' + x.applied + '</p>' + (inBooking ? '' : '<a class="nsw-btn" href="/marcar/#roleta">' + x.book + ' →</a>');
    }
    return h;
  }

  function render(card) {
    var x = t(), s = getState();
    card.innerHTML = '<div class="nsw-snow"></div>' +
      '<div class="nsw-wheelwrap"><div class="nsw-pointer"></div>' + wheelSVG() +
      '<button type="button" class="nsw-hub"' + (s ? ' disabled' : '') + '>' + (s ? '🎁' : x.spin) + '</button></div>' +
      '<div class="nsw-txt">' + (s ? resultHTML(s)
        : '<div class="nsw-eyebrow">' + x.eyebrow + '</div><h3 class="nsw-title">' + x.title + '</h3><p class="nsw-sub">' + x.sub + '</p>' +
          '<button type="button" class="nsw-btn nsw-go">🎡 ' + x.spinBtn + '</button>') + '</div>';
    var wheel = card.querySelector('.nsw-wheel');
    if (s) { wheel.style.transition = 'none'; wheel.style.transform = 'rotate(' + angleFor(sliceById(s.id)) + 'deg)'; return; }
    var go = function () {
      if (card.dataset.busy) return; card.dataset.busy = '1';
      var i = draw(), sl = SLICES[i];
      var st2 = { id: sl.id, at: Date.now() };
      if (sl.free) st2.code = newCode(sl.free);
      setState(st2);
      if (typeof fbq === 'function') { try { fbq('trackCustom', 'WheelSpin', { prize: sl.id }); } catch (e) {} }
      var hub = card.querySelector('.nsw-hub'), btn = card.querySelector('.nsw-go');
      hub.disabled = true; if (btn) { btn.disabled = true; btn.textContent = x.spinning; }
      var seg = 360 / SLICES.length, jitter = (Math.random() - 0.5) * seg * 0.6;
      wheel.style.transform = 'rotate(' + (360 * 6 + angleFor(i, jitter)) + 'deg)';
      setTimeout(function () {
        delete card.dataset.busy;
        card.querySelector('.nsw-txt').innerHTML = resultHTML(st2);
        hub.textContent = '🎁';
        confetti(card);
        if (!sl.free) applyToForm(sl.id);
        updateFloat();
      }, 5000);
    };
    card.querySelector('.nsw-hub').onclick = go;
    card.querySelector('.nsw-go').onclick = go;
  }

  function mountCard() {
    var sec = document.getElementById('booking'); if (!sec) return null;
    var anchor = sec.querySelector('.booking-container'); if (!anchor) return null;
    var card = document.createElement('div'); card.className = 'nsw-card'; card.id = 'roleta';
    anchor.parentNode.insertBefore(card, anchor);
    render(card);
    return card;
  }

  // ---------- botão flutuante ----------
  var floatEl = null;
  function updateFloat() {
    var sec = document.getElementById('booking');
    if (/\/marcar\/?$/.test(location.pathname)) { if (floatEl) floatEl.remove(); floatEl = null; return; }
    var x = t(), s = getState();
    if (!floatEl) { floatEl = document.createElement('a'); floatEl.className = 'nsw-float'; document.body.appendChild(floatEl); }
    floatEl.href = sec ? '#roleta' : '/marcar/#roleta';
    floatEl.innerHTML = s ? '🎁 ' + x.floatWon + ' ' + prizeText(s) : '🎡 ' + x.float;
  }

  function init() {
    var card = mountCard();
    updateFloat();
    var s = getState();
    if (s && !SLICES[sliceById(s.id)].free) setTimeout(function () { applyToForm(s.id); }, 300);
    var last = lang();
    setInterval(function () {
      var l = lang(); if (l === last) return; last = l;
      if (card && !card.dataset.busy) render(card);
      updateFloat();
    }, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
