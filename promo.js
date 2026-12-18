/* NS Detailing — "Abra o seu presente" (campanha de Natal).
   - Na secção de marcação (#booking) mostra um presente que a pessoa abre e ganha um prémio.
     Todos os prémios incluem pelo menos -15% (o desconto prometido nos anúncios com o cupão NS15).
   - Nas outras páginas mostra um botão flutuante que leva à marcação.
   - O prémio fica guardado no navegador (não dá para "voltar a sortear") e é aplicado sozinho no valor final.
   As páginas de marcação usam window.NSPromo para validar cupões. */
(function () {
  var COUPONS = {
    NS15:      { pct: 15 },
    NATAL15:   { pct: 15 },
    NATAL20:   { pct: 20 },
    NATALPNEU: { pct: 15, gift: 'tire' },
    NATALAMB:  { pct: 15, gift: 'fresh' }
  };
  // probabilidades do sorteio (somam 100)
  var DRAW = [['NATAL15', 50], ['NATALPNEU', 20], ['NATALAMB', 15], ['NATAL20', 15]];
  var KEY = 'nsGiftXmas26';

  var TXT = {
    pt: {
      eyebrow: '🎄 PRESENTE DE NATAL', title: 'Tem um presente à sua espera',
      sub: 'Já tem <b>-15% garantido</b>. Abra o presente e veja se ganha ainda mais!',
      open: 'Abrir o presente', won: 'Parabéns! Ganhou:', applied: 'Já está aplicado no valor final da sua marcação.',
      book: 'Marcar agora', float: 'Abra o seu presente', floatWon: 'O seu presente:',
      p: { NATAL15: '-15% na sua limpeza', NATAL20: '-20% na sua limpeza', NATALPNEU: '-15% + brilho de pneus grátis', NATALAMB: '-15% + ambientador grátis' },
      g: { tire: 'Brilho de pneus', fresh: 'Ambientador' }, free: 'Grátis'
    },
    en: {
      eyebrow: '🎄 CHRISTMAS GIFT', title: 'There is a gift waiting for you',
      sub: 'You already have <b>15% off guaranteed</b>. Open the gift and see if you win even more!',
      open: 'Open the gift', won: 'Congratulations! You won:', applied: 'It is already applied to your booking total.',
      book: 'Book now', float: 'Open your gift', floatWon: 'Your gift:',
      p: { NATAL15: '15% off your cleaning', NATAL20: '20% off your cleaning', NATALPNEU: '15% off + free tyre shine', NATALAMB: '15% off + free air freshener' },
      g: { tire: 'Tyre shine', fresh: 'Air freshener' }, free: 'Free'
    },
    es: {
      eyebrow: '🎄 REGALO DE NAVIDAD', title: 'Tiene un regalo esperándole',
      sub: 'Ya tiene un <b>15% garantizado</b>. ¡Abra el regalo y vea si gana aún más!',
      open: 'Abrir el regalo', won: '¡Enhorabuena! Ha ganado:', applied: 'Ya está aplicado en el total de su reserva.',
      book: 'Reservar ahora', float: 'Abra su regalo', floatWon: 'Su regalo:',
      p: { NATAL15: '-15% en su limpieza', NATAL20: '-20% en su limpieza', NATALPNEU: '-15% + brillo de neumáticos gratis', NATALAMB: '-15% + ambientador gratis' },
      g: { tire: 'Brillo de neumáticos', fresh: 'Ambientador' }, free: 'Gratis'
    }
  };
  function lang() { var l = 'pt'; try { l = localStorage.getItem('nsLang') || 'pt'; } catch (e) {} return TXT[l] ? l : 'pt'; }
  function t() { return TXT[lang()]; }

  function getPrize() { try { var v = localStorage.getItem(KEY); return COUPONS[v] ? v : null; } catch (e) { return null; } }
  function setPrize(c) { try { localStorage.setItem(KEY, c); } catch (e) {} }
  function draw() {
    var r = Math.random() * 100, acc = 0;
    for (var i = 0; i < DRAW.length; i++) { acc += DRAW[i][1]; if (r < acc) return DRAW[i][0]; }
    return 'NATAL15';
  }

  // ---------- API usada pelo formulário de marcação ----------
  window.NSPromo = {
    code: 'NS15', pct: 15,
    active: function () { return true; },
    info: function (c) { return COUPONS[String(c || '').trim().toUpperCase()] || null; },
    isValid: function (c) { return !!COUPONS[String(c || '').trim().toUpperCase()]; },
    giftLabel: function (c) { var i = COUPONS[c]; return i && i.gift ? t().g[i.gift] : ''; },
    freeLabel: function () { return t().free; },
    prize: getPrize,
    markUsed: function () {}
  };

  // ---------- estilos ----------
  var css = '' +
    '.nsg-card{position:relative;overflow:hidden;max-width:1100px;margin:0 auto 32px;border-radius:18px;border:1px solid rgba(168,85,247,.45);' +
    'background:radial-gradient(120% 140% at 0% 0%,rgba(124,58,237,.30),rgba(20,20,22,.95) 55%),#141416;padding:26px 28px;display:flex;align-items:center;gap:26px;font-family:"DM Sans",sans-serif;color:#fff}' +
    '.nsg-snow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20% 30%,rgba(255,255,255,.35) 50%,transparent 51%),radial-gradient(1.5px 1.5px at 70% 20%,rgba(255,255,255,.3) 50%,transparent 51%),radial-gradient(2px 2px at 85% 70%,rgba(255,255,255,.25) 50%,transparent 51%),radial-gradient(1.5px 1.5px at 40% 80%,rgba(255,255,255,.25) 50%,transparent 51%),radial-gradient(1.5px 1.5px at 55% 45%,rgba(255,255,255,.2) 50%,transparent 51%)}' +
    '.nsg-box{position:relative;flex:0 0 120px;height:120px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.nsg-body{position:absolute;left:10px;right:10px;bottom:0;height:72px;border-radius:8px;background:linear-gradient(160deg,#8b5cf6,#5b21b6);box-shadow:0 10px 30px rgba(124,58,237,.45)}' +
    '.nsg-lid{position:absolute;left:2px;right:2px;top:26px;height:26px;border-radius:7px;background:linear-gradient(160deg,#a78bfa,#6d28d9);transition:transform .55s cubic-bezier(.3,1.6,.5,1),opacity .5s;z-index:2}' +
    '.nsg-rib-v{position:absolute;left:50%;width:16px;margin-left:-8px;top:26px;bottom:0;background:linear-gradient(#fde68a,#f59e0b);z-index:3;transition:opacity .4s}' +
    '.nsg-rib-h{position:absolute;left:10px;right:10px;bottom:30px;height:14px;background:linear-gradient(90deg,#f59e0b,#fde68a,#f59e0b)}' +
    '.nsg-bow{position:absolute;left:50%;top:4px;width:56px;height:28px;margin-left:-28px;z-index:4;transition:transform .55s,opacity .5s}' +
    '.nsg-bow:before,.nsg-bow:after{content:"";position:absolute;top:0;width:26px;height:24px;border:6px solid #fbbf24;border-radius:50% 50% 50% 50%}' +
    '.nsg-bow:before{left:0;transform:rotate(-20deg)}.nsg-bow:after{right:0;transform:rotate(20deg)}' +
    '.nsg-box.shake{animation:nsgShake .7s ease-in-out}' +
    '@keyframes nsgShake{0%,100%{transform:rotate(0)}15%{transform:rotate(-9deg)}30%{transform:rotate(8deg)}45%{transform:rotate(-7deg)}60%{transform:rotate(6deg)}75%{transform:rotate(-3deg)}}' +
    '.nsg-box.open .nsg-lid{transform:translateY(-46px) rotate(-18deg);opacity:0}.nsg-box.open .nsg-bow{transform:translateY(-50px) rotate(-18deg);opacity:0}.nsg-box.open .nsg-rib-v{opacity:.0}' +
    '.nsg-pop{position:absolute;left:50%;bottom:30px;transform:translate(-50%,10px) scale(.4);opacity:0;font-size:46px;z-index:5;transition:all .5s .25s cubic-bezier(.3,1.6,.5,1)}' +
    '.nsg-box.open .nsg-pop{transform:translate(-50%,-34px) scale(1);opacity:1}' +
    '.nsg-txt{position:relative;flex:1;min-width:0}' +
    '.nsg-eyebrow{font-size:.72rem;letter-spacing:2.5px;font-weight:700;color:#c4b5fd;margin-bottom:6px}' +
    '.nsg-title{font-family:"Bebas Neue",sans-serif;font-size:2.1rem;letter-spacing:1px;line-height:1.05;margin:0 0 6px}' +
    '.nsg-sub{font-size:.95rem;color:#d4d4d8;line-height:1.5;margin:0 0 14px}' +
    '.nsg-btn{display:inline-block;border:0;border-radius:10px;background:#fff;color:#0d0d0d;font:700 .95rem "DM Sans",sans-serif;padding:12px 22px;cursor:pointer;text-decoration:none}' +
    '.nsg-btn:hover{transform:translateY(-1px)}' +
    '.nsg-prize{font-family:"Bebas Neue",sans-serif;font-size:2.4rem;letter-spacing:1px;line-height:1;color:#c084fc;margin:2px 0 8px}' +
    '.nsg-conf{position:absolute;width:8px;height:12px;top:50%;left:70px;z-index:6;border-radius:2px;pointer-events:none;animation:nsgConf 1.1s ease-out forwards}' +
    '@keyframes nsgConf{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}' +
    '.nsg-float{position:fixed;left:20px;bottom:28px;z-index:998;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:30px;background:linear-gradient(135deg,#7c3aed,#5b21b6);' +
    'color:#fff;font:700 .88rem "DM Sans",sans-serif;text-decoration:none;box-shadow:0 6px 24px rgba(124,58,237,.5);animation:nsgBob 2.4s ease-in-out infinite}' +
    '@keyframes nsgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
    '@media(max-width:640px){.nsg-card{flex-direction:column;text-align:center;padding:24px 20px;gap:14px}.nsg-box{flex-basis:auto;width:120px}.nsg-title{font-size:1.8rem}.nsg-float{left:14px;bottom:22px;font-size:.82rem;padding:11px 14px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- aplicar no formulário ----------
  function applyToForm(code) {
    var inp = document.getElementById('coupon-input');
    if (!inp || typeof window.applyCoupon !== 'function') return;
    inp.value = code;
    try { window.applyCoupon(); } catch (e) {}
  }

  // ---------- cartão do presente ----------
  function confetti(box) {
    var cols = ['#a855f7', '#fbbf24', '#ffffff', '#22c55e', '#ef4444', '#7c3aed'];
    for (var i = 0; i < 26; i++) {
      var c = document.createElement('i'); c.className = 'nsg-conf';
      c.style.background = cols[i % cols.length];
      c.style.setProperty('--x', (Math.random() * 260 - 130) + 'px');
      c.style.setProperty('--y', (Math.random() * -170 - 20) + 'px');
      c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      c.style.animationDelay = (Math.random() * 0.15) + 's';
      box.parentNode.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 1500); })(c);
    }
  }
  function render(card, opened, animate) {
    var x = t(), prize = getPrize();
    var inBooking = !!document.getElementById('booking-form');
    card.innerHTML = '<div class="nsg-snow"></div>' +
      '<div class="nsg-box' + (opened ? ' open' : '') + '" role="button" aria-label="' + x.open + '">' +
        '<div class="nsg-body"></div><div class="nsg-rib-h"></div><div class="nsg-rib-v"></div><div class="nsg-lid"></div><div class="nsg-bow"></div><div class="nsg-pop">🎉</div></div>' +
      '<div class="nsg-txt"><div class="nsg-eyebrow">' + x.eyebrow + '</div>' +
      (opened
        ? '<div class="nsg-sub" style="margin:0 0 2px">' + x.won + '</div><div class="nsg-prize">' + x.p[prize] + '</div>' +
          '<p class="nsg-sub">' + x.applied + '</p>' +
          (inBooking ? '' : '<a class="nsg-btn" href="/marcar/#booking">' + x.book + ' →</a>')
        : '<h3 class="nsg-title">' + x.title + '</h3><p class="nsg-sub">' + x.sub + '</p><button type="button" class="nsg-btn">🎁 ' + x.open + '</button>') +
      '</div>';
    if (!opened) {
      var box = card.querySelector('.nsg-box'), btn = card.querySelector('.nsg-btn');
      var go = function () {
        if (card.dataset.busy) return; card.dataset.busy = '1';
        var code = draw(); setPrize(code);
        if (typeof fbq === 'function') { try { fbq('trackCustom', 'GiftOpened', { prize: code }); } catch (e) {} }
        box.classList.add('shake');
        setTimeout(function () {
          box.classList.remove('shake'); box.classList.add('open'); confetti(box);
          setTimeout(function () { render(card, true); applyToForm(code); updateFloat(); }, 900);
        }, 700);
      };
      box.onclick = go; btn.onclick = go;
    }
  }
  function mountCard() {
    var sec = document.getElementById('booking'); if (!sec) return null;
    var anchor = sec.querySelector('.booking-container'); if (!anchor) return null;
    var card = document.createElement('div'); card.className = 'nsg-card'; card.id = 'presente';
    anchor.parentNode.insertBefore(card, anchor);
    render(card, !!getPrize());
    return card;
  }

  // ---------- botão flutuante ----------
  var floatEl = null;
  function updateFloat() {
    var sec = document.getElementById('booking');
    var isBookingPage = /\/marcar\/?$/.test(location.pathname);
    if (isBookingPage) { if (floatEl) floatEl.remove(); return; }
    var x = t(), p = getPrize();
    if (!floatEl) { floatEl = document.createElement('a'); floatEl.className = 'nsg-float'; document.body.appendChild(floatEl); }
    floatEl.href = sec ? '#presente' : '/marcar/#presente';
    floatEl.innerHTML = p ? '🎁 ' + x.floatWon + ' ' + x.p[p] : '🎁 ' + x.float;
  }

  function init() {
    var card = mountCard();
    updateFloat();
    var p = getPrize();
    if (p) setTimeout(function () { applyToForm(p); }, 300);
    // quando a língua muda, refaz os textos
    var last = lang();
    setInterval(function () {
      var l = lang(); if (l === last) return; last = l;
      if (card && !card.dataset.busy) render(card, !!getPrize());
      else if (card) render(card, true);
      updateFloat();
    }, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
