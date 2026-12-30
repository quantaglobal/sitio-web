// Aviso de cookies y Google Analytics (a través de Google Tag Manager).
// No se carga nada de Google hasta que la persona acepta.
{
  const CONTENEDOR = 'GTM-M4KSF6HZ';
  const CLAVE = 'quanta-cookies';
  const VIGENCIA = 365 * 24 * 60 * 60 * 1000; // se vuelve a preguntar al cabo de un año

  const T = {
    es: { region: 'Aviso de cookies', texto: 'Usamos cookies de Google Analytics para saber cómo se usa este sitio. Solo se activan si las aceptas.', mas: 'Aviso de privacidad', si: 'Aceptar', no: 'Rechazar' },
    en: { region: 'Cookie notice', texto: 'We use Google Analytics cookies to learn how this site is used. They are only set if you accept.', mas: 'Privacy notice', si: 'Accept', no: 'Reject' }
  }[document.documentElement.lang === 'en' ? 'en' : 'es'];

  // Si el navegador bloquea el almacenamiento, el aviso funciona igual pero no recuerda la elección
  const leer = () => {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE));
      return g && Date.now() - g.fecha < VIGENCIA ? g.eleccion : null;
    } catch { return null; }
  };
  const guardar = eleccion => {
    try { localStorage.setItem(CLAVE, JSON.stringify({ eleccion, fecha: Date.now() })); } catch {}
  };

  let activa = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const evento = (nombre, datos = {}) => { if (activa) gtag('event', nombre, datos); };

  const activar = () => {
    if (activa) return;
    activa = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${CONTENEDOR}`;
    document.head.append(s);

    const vistas = new IntersectionObserver(entradas => entradas.forEach(e => {
      if (!e.isIntersecting) return;
      vistas.unobserve(e.target);
      evento('ver_seccion', { seccion: e.target.dataset.seccion });
    }), { rootMargin: '0px 0px -40% 0px' });
    document.querySelectorAll('[data-seccion]').forEach(s => vistas.observe(s));
  };

  const borrarCookies = () => {
    const partes = location.hostname.split('.');
    const dominios = ['', ...partes.map((_, i) => `;domain=.${partes.slice(i).join('.')}`)];
    document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga(_|$)/.test(n))
      .forEach(n => dominios.forEach(d => { document.cookie = `${n}=;max-age=0;path=/${d}`; }));
  };

  document.querySelector('.boton')?.addEventListener('click', () => evento('clic_ver_servicios'));
  document.querySelector('header [hreflang]')?.addEventListener('click', e => evento('cambio_idioma', { idioma: e.currentTarget.hreflang }));
  document.querySelector('#cabezal')?.addEventListener('change', () => evento('uso_cabezal'), { once: true });

  const preferencias = document.querySelector('#preferencias-cookies');
  const aviso = document.createElement('section');
  aviso.className = 'aviso';
  aviso.hidden = true;
  aviso.setAttribute('aria-label', T.region);
  aviso.innerHTML = `<p>${T.texto} <a>${T.mas}</a></p><div><button type="button" data-eleccion="no">${T.no}</button><button type="button" data-eleccion="si">${T.si}</button></div>`;
  aviso.querySelector('a').href = document.querySelector('#enlace-privacidad').href;
  document.querySelector('.saltar').after(aviso);

  let reabierto = false;
  aviso.addEventListener('click', e => {
    const eleccion = e.target.dataset.eleccion;
    if (!eleccion) return;
    guardar(eleccion);
    aviso.hidden = true;
    if (reabierto) preferencias.focus();
    if (eleccion === 'si') activar();
    else {
      borrarCookies();
      if (activa) location.reload(); // la única forma de descargar los scripts de Google
    }
  });
  preferencias.hidden = false;
  preferencias.addEventListener('click', () => {
    reabierto = true;
    aviso.hidden = false;
    aviso.querySelector('button').focus();
  });

  const eleccion = leer();
  if (eleccion === 'si') activar();
  else {
    borrarCookies(); // Analytics puede reescribirlas mientras la página se recarga tras un rechazo
    if (!eleccion) aviso.hidden = false;
  }
}
