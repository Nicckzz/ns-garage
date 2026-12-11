/* NS Detailing — pop-up de desconto -15% (cupão NS15) com timer de 10 minutos.
   Incluído em index.html, services.html e marcar/index.html.
   As páginas de marcação usam window.NSPromo para validar o cupão. */
(function () {
  var CODE = 'NS15', PCT = 15, DURATION = 10 * 60 * 1000, DELAY = 4000;
  var RESET_AFTER = 7 * 24 * 60 * 60 * 1000; // volta a mostrar a oferta passados 7 dias
  var KEY = 'nsPromo';

  var TXT = {
    pt: { badge: 'OFERTA EXCLUSIVA', title: 'Ganhou 15% de desconto!', sub: 'Marque a sua limpeza nos próximos <b>10 minutos</b> e use este cupão no fim da marcação:', copy: 'Copiar', copied: 'Copiado ✓', cta: 'Marcar agora', note: 'Válido na 1.ª limpeza. O desconto aparece no valor final.', bar: '-15% com o cupão', left: 'restam', close: 'Fechar' },
    en: { badge: 'EXCLUSIVE OFFER', title: 'You got 15% off!', sub: 'Book your cleaning in the next <b>10 minutes</b> and use this coupon at the end of the booking:', copy: 'Copy', copied: 'Copied ✓', cta: 'Book now', note: 'Valid on your first cleaning. The discount shows in the final price.', bar: '-15% with coupon', left: 'left', close: 'Close' },
    es: { badge: 'OFERTA EXCLUSIVA', title: '¡Has ganado un 15% de descuento!', sub: 'Reserva tu limpieza en los próximos <b>10 minutos</b> y usa este cupón al final de la reserva:', copy: 'Copiar', copied: 'Copiado ✓', cta: 'Reservar ahora', note: 'Válido en la primera limpieza. El descuento aparece en el precio final.', bar: '-15% con el cupón', left: 'quedan', close: 'Cerrar' }
  };
  function lang() { var l = 'pt'; try { l = localStorage.getItem('nsLang') || 'pt'; } catch (e) {} return TXT[l] ? l : 'pt'; }
  function t() { return TXT[lang()]; }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  if (state && (Date.now() - state.start > RESET_AFTER)) { state = null; save(null); }

  function remaining() { return state && !state.used ? Math.max(0, state.start + DURATION - Date.now()) : 0; }
  function active() { return remaining() > 0; }

  // API usada pelo formulário de marcação
  window.NSPromo = {
    code: CODE, pct: PCT,
    active: active,
    isValid: function (c) { return String(c || '').trim().toUpperCase() === CODE && active(); },
    markUsed: function () { if (state) { state.used = true; save(state); } hideBar(); }
  };

  // ---------- estilos ----------
  var css = '' +
    '.nsp-bar{position:fixed;top:0;left:0;right:0;height:30px;z-index:1001;display:flex;align-items:center;justify-content:center;gap:8px;' +
    'background:linear-gradient(90deg,#5b21b6,#7c3aed,#5b21b6);color:#fff;font:500 .78rem/1 "DM Sans",sans-serif;letter-spacing:.2px;cursor:pointer;' +
    'box-shadow:0 2px 12px rgba(0,0,0,.35)}' +
    '.nsp-bar b{font-weight:700;letter-spacing:1px}.nsp-bar .nsp-time{font-variant-numeric:tabular-nums;background:rgba(0,0,0,.28);padding:3px 7px;border-radius:5px;font-weight:700}' +
    'body.nsp-on nav{top:30px!important}' +
    '.nsp-ov{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity .3s}' +
    '.nsp-ov.show{opacity:1}' +
    '.nsp-card{position:relative;width:100%;max-width:400px;background:#141414;border:1px solid #7c3aed;border-radius:16px;padding:30px 26px 24px;text-align:center;color:#fff;' +
    'font-family:"DM Sans",sans-serif;box-shadow:0 20px 60px rgba(124,58,237,.35);transform:translateY(12px) scale(.97);transition:transform .3s}' +
    '.nsp-ov.show .nsp-card{transform:none}' +
    '.nsp-x{position:absolute;top:10px;right:12px;background:none;border:0;color:#999;font-size:1.3rem;cursor:pointer;line-height:1;padding:6px}' +
    '.nsp-badge{display:inline-block;font-size:.66rem;letter-spacing:2px;font-weight:700;color:#a855f7;border:1px solid rgba(168,85,247,.45);border-radius:20px;padding:4px 10px;margin-bottom:12px}' +
    '.nsp-title{font-family:"Bebas Neue",sans-serif;font-size:2.3rem;letter-spacing:1px;line-height:1;margin:0 0 10px}' +
    '.nsp-sub{font-size:.92rem;color:#cfcfcf;line-height:1.5;margin:0 0 16px}' +
    '.nsp-code{display:flex;align-items:stretch;border:2px dashed #a855f7;border-radius:10px;overflow:hidden;margin:0 0 14px}' +
    '.nsp-code span{flex:1;font-family:"Bebas Neue",sans-serif;font-size:1.9rem;letter-spacing:4px;padding:8px 0 4px;background:rgba(124,58,237,.12)}' +
    '.nsp-code button{border:0;background:#7c3aed;color:#fff;font:600 .85rem "DM Sans",sans-serif;padding:0 18px;cursor:pointer;min-width:96px}' +
    '.nsp-timer{font-size:.82rem;color:#999;margin-bottom:16px}.nsp-timer b{color:#fff;font-variant-numeric:tabular-nums}' +
    '.nsp-cta{display:block;width:100%;background:#fff;color:#0d0d0d;border:0;border-radius:10px;padding:13px;font:700 .95rem "DM Sans",sans-serif;cursor:pointer;text-decoration:none}' +
    '.nsp-note{font-size:.72rem;color:#777;margin-top:10px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function fmt(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }

  // ---------- barra com timer ----------
  var bar = null;
  function showBar() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'nsp-bar'; bar.setAttribute('role', 'button');
    bar.onclick = openPopup;
    document.body.appendChild(bar); document.body.classList.add('nsp-on');
  }
  function hideBar() { if (bar) { bar.remove(); bar = null; } document.body.classList.remove('nsp-on'); }
  function tick() {
    var r = remaining();
    if (r <= 0) { hideBar(); var tm = document.querySelector('.nsp-timer b'); if (tm) tm.textContent = '00:00'; clearInterval(iv); return; }
    showBar();
    var x = t();
    bar.innerHTML = '🎁 ' + x.bar + ' <b>' + CODE + '</b> · ' + x.left + ' <span class="nsp-time">' + fmt(r) + '</span>';
    var tm2 = document.querySelector('.nsp-timer b'); if (tm2) tm2.textContent = fmt(r);
  }
  var iv = null;
  function startTicking() { tick(); clearInterval(iv); iv = setInterval(tick, 1000); }

  // ---------- pop-up ----------
  function isBookingPage() { return !!document.getElementById('booking-form'); }
  function openPopup() {
    if (document.querySelector('.nsp-ov')) return;
    var x = t();
    var ov = document.createElement('div'); ov.className = 'nsp-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="nsp-card">' +
      '<button class="nsp-x" aria-label="' + x.close + '">✕</button>' +
      '<div class="nsp-badge">' + x.badge + '</div>' +
      '<h3 class="nsp-title">' + x.title + '</h3>' +
      '<p class="nsp-sub">' + x.sub + '</p>' +
      '<div class="nsp-code"><span>' + CODE + '</span><button type="button" class="nsp-copy">' + x.copy + '</button></div>' +
      '<div class="nsp-timer">⏱ <b>' + fmt(remaining()) + '</b></div>' +
      '<a class="nsp-cta" href="' + (isBookingPage() ? '#booking' : '/marcar/') + '">' + x.cta + ' →</a>' +
      '<div class="nsp-note">' + x.note + '</div></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('show'); });
    function close() { ov.classList.remove('show'); setTimeout(function () { ov.remove(); }, 250); }
    ov.querySelector('.nsp-x').onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    ov.querySelector('.nsp-cta').onclick = function () { if (isBookingPage()) close(); };
    ov.querySelector('.nsp-copy').onclick = function () {
      var b = this;
      var done = function () { b.textContent = x.copied; setTimeout(function () { b.textContent = x.copy; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(CODE).then(done, function () { fallback(); done(); });
      else { fallback(); done(); }
    };
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  }
  function fallback() {
    var ta = document.createElement('textarea'); ta.value = CODE; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
  }

  function init() {
    if (state && state.used) return;
    if (state) { if (active()) startTicking(); return; } // já viu a oferta: só o timer (ou nada, se expirou)
    setTimeout(function () {
      state = { start: Date.now() }; save(state);
      openPopup(); startTicking();
    }, DELAY);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
