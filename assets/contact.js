// Formulario de contacto: validación + envío AJAX a FormSubmit (sin secretos).
(function () {
  var f = document.getElementById('contactForm');
  if (!f) return;
  var root = document.documentElement;
  var lang = function () { return root.getAttribute('data-lang') === 'es' ? 'es' : 'en'; };
  var T = {
    en: { copied: 'Copied', copy: 'Copy', now: 'Now {t} in Buenos Aires', yours: ' · {t} for you', subject: 'Portfolio message', juego: 'Hi, I am interested in a custom video game like Pixel Metro. ', auto: 'Thanks for writing! I got your message and will reply by email, in English or Spanish. — Leandro Buchter · LCA ITECH (Buenos Aires, UTC−3) · https://portfolio.lcaitech.com', req: 'Required.', email: 'Enter a valid email.', need: 'Please write a message.', consent: 'Please accept to continue.', sending: 'Sending…', ok: 'Thanks! Your message was sent. I will reply by email.', err: 'Could not send right now. Please email itech.lca@gmail.com or message t.me/leandroLCA on Telegram.', fix: 'Please check the highlighted fields.' },
    es: { copied: 'Copiado', copy: 'Copiar', now: 'Ahora son las {t} en Buenos Aires', yours: ' · {t} para ti', subject: 'Mensaje desde el portfolio', juego: 'Hola, me interesa un videojuego a medida como Pixel Metro. ', auto: '¡Gracias por escribir! Recibí tu mensaje y te respondo por email, en español o en inglés. — Leandro Buchter · LCA ITECH (Buenos Aires, UTC−3) · https://portfolio.lcaitech.com/es/', req: 'Obligatorio.', email: 'Ingresa un email válido.', need: 'Escribe un mensaje.', consent: 'Acepta para continuar.', sending: 'Enviando…', ok: '¡Gracias! Tu mensaje se envió. Te respondo por email.', err: 'No se pudo enviar ahora. Escríbeme a itech.lca@gmail.com o por Telegram a t.me/leandroLCA.', fix: 'Revisa los campos marcados.' }
  };
  // Reloj de Buenos Aires (y la hora del visitante, solo en pantalla).
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var clock = document.getElementById('cxClock');
  function hhmm(zone) {
    try { return new Intl.DateTimeFormat(lang() === 'es' ? 'es' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone }).format(new Date()); }
    catch (e) { return ''; }
  }
  function tick() {
    if (!clock) return;
    var t = T[lang()], ba = hhmm('America/Argentina/Buenos_Aires');
    if (!ba) return;
    var mine = tz && hhmm(tz);
    clock.textContent = t.now.replace('{t}', ba) + (mine && mine !== ba ? t.yours.replace('{t}', mine) : '');
    clock.hidden = false;
  }
  tick();
  setInterval(tick, 30000);

  // CTA de la sección Juegos: llega al formulario con el mensaje ya empezado.
  var msg = document.getElementById('cfMsg');
  document.querySelectorAll('a[data-motivo="juego"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (msg && !msg.value.trim()) msg.value = T[lang()].juego;
      // En scroll normal, directo al formulario (arriba de Contacto está el bloque de software).
      if (!root.classList.contains('deck')) { e.preventDefault(); (f.closest('.contact__box') || f).scrollIntoView({ block: 'start' }); }
    });
  });

  // Botón "Copiar" del email
  document.querySelectorAll('.cx__copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      var done = function () {
        var t = T[lang()];
        b.classList.add('is-ok'); b.textContent = t.copied;
        setTimeout(function () { b.classList.remove('is-ok'); b.textContent = t.copy; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () {});
    });
  });

  // En la versión en español, el mailto lleva el asunto en español
  var mail = f.querySelector('.cf__mail[data-subject-es]');
  if (mail && lang() === 'es') mail.href = mail.href.replace(/subject=[^&]*/, 'subject=' + mail.getAttribute('data-subject-es'));

  var status = document.getElementById('cfStatus');
  var btn = document.getElementById('cfSubmit');
  function setErr(el, msg) {
    var e = document.getElementById(el.id + 'Err');
    if (msg) { el.setAttribute('aria-invalid', 'true'); if (e) { e.textContent = msg; el.setAttribute('aria-describedby', e.id); } }
    else { el.removeAttribute('aria-invalid'); if (e) e.textContent = ''; }
  }
  function check(el) {
    var t = T[lang()], v = (el.value || '').trim(), m = '';
    if (el.type === 'checkbox') m = el.checked ? '' : t.consent;
    else if (!v) m = el.id === 'cfMsg' ? t.need : t.req;
    else if (el.id === 'cfEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = t.email;
    setErr(el, m);
    return !m;
  }
  var req = ['cfName', 'cfEmail', 'cfMsg', 'cfConsent'].map(function (id) { return document.getElementById(id); });
  req.forEach(function (el) {
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'blur', function () { if (el.value || el.type === 'checkbox' || el.hasAttribute('aria-invalid')) check(el); });
  });
  function show(kind, msg) { status.hidden = false; status.className = 'cf__status ' + kind; status.textContent = msg; }

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var t = T[lang()];
    var bad = req.filter(function (el) { return !check(el); });
    if (bad.length) { show('err', t.fix); bad[0].focus(); return; }
    if (f.elements._honey.value) { show('ok', t.ok); f.reset(); return; } // bot
    var d = {};
    new FormData(f).forEach(function (v, k) { if (k !== '_honey') d[k] = String(v).trim(); });
    d._subject = t.subject + ': ' + d.name;
    d._autoresponse = t.auto;
    d._replyto = d.email;
    d._template = 'table';
    d._captcha = 'false';
    d.page_language = lang();
    btn.disabled = true; show('', t.sending);
    fetch('https://formsubmit.co/ajax/itech.lca@gmail.com', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d)
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok && String(x.j.success) === 'true') { show('ok', t.ok); f.reset(); }
        else throw new Error(x.j && x.j.message);
      })
      .catch(function () { show('err', t.err); })
      .then(function () { btn.disabled = false; });
  });
})();
