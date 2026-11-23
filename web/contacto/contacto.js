// Pone en la página el contacto vigente (Panel → Contacto, GET /api/contacto).
// Si la API no responde, queda el correo escrito en el HTML.
(function () {
  var CORREO_HTML = 'infoonelingo@gmail.com';
  var todos = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  fetch('/api/contacto', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (c) {
      if (!c || !c.correo) return;
      todos('a[href^="mailto:' + CORREO_HTML + '"]').forEach(function (a) {
        a.href = a.getAttribute('href').replace(CORREO_HTML, c.correo);
        if (a.textContent.trim() === CORREO_HTML) a.textContent = c.correo;
      });
      if (!c.telefono) return;
      var digitos = c.telefono.replace(/\D/g, '');
      var enlazar = function (a) { a.href = 'tel:+' + digitos; a.textContent = c.telefono; };
      todos('[data-contacto="telefono"]').forEach(function (s) {
        var a = document.createElement('a');
        enlazar(a);
        s.textContent = ' · ';
        s.appendChild(a);
        s.hidden = false;
      });
      todos('[data-contacto="tel"]').forEach(enlazar);
      todos('[data-contacto="bloque-telefono"]').forEach(function (d) { d.hidden = false; });
      if (!c.whatsapp) return;
      todos('[data-contacto="whatsapp"]').forEach(function (a) { a.href = 'https://wa.me/' + digitos; });
      todos('[data-contacto="bloque-whatsapp"]').forEach(function (d) { d.hidden = false; });
    })
    .catch(function () {});
})();
