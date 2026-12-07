/* =====================================================================
   ZONA LETAL · FUNCIONES COMPARTIDAS
   No hace falta tocar este archivo. Los textos están en config.js
   ===================================================================== */

(function () {
  var C = window.ZL_CONFIG || {};

  /* Aplica el color principal elegido en config.js */
  if (C.colorPrincipal) {
    document.documentElement.style.setProperty("--rojo", C.colorPrincipal);
  }

  /* Logo: mira de francotirador dibujada en SVG */
  var LOGO_SVG =
    '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="50" cy="50" r="40" fill="none" stroke="var(--rojo)" stroke-width="4"/>' +
      '<circle cx="50" cy="50" r="27" fill="none" stroke="#f2f2f2" stroke-width="1.5" stroke-dasharray="4 4"/>' +
      '<line x1="50" y1="2"  x2="50" y2="36" stroke="#f2f2f2" stroke-width="4"/>' +
      '<line x1="50" y1="64" x2="50" y2="98" stroke="#f2f2f2" stroke-width="4"/>' +
      '<line x1="2"  y1="50" x2="36" y2="50" stroke="#f2f2f2" stroke-width="4"/>' +
      '<line x1="64" y1="50" x2="98" y2="50" stroke="#f2f2f2" stroke-width="4"/>' +
      '<circle cx="50" cy="50" r="4.5" fill="var(--rojo)"/>' +
      '<path d="M50 10 v6 M50 84 v6 M10 50 h6 M84 50 h6" stroke="var(--rojo)" stroke-width="3"/>' +
    '</svg>';

  /* Pone el texto de config.js en cada elemento con data-texto="ruta.al.texto" */
  function leer(ruta) {
    return ruta.split(".").reduce(function (obj, k) {
      return obj == null ? undefined : obj[k];
    }, C);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".zl-logo").forEach(function (el) {
      el.innerHTML = LOGO_SVG;
    });
    document.querySelectorAll("[data-texto]").forEach(function (el) {
      var valor = leer(el.getAttribute("data-texto"));
      if (valor != null) el.textContent = valor;
    });
    if (C.fondoOscuro && document.body.classList.contains("usa-fondo")) {
      document.body.classList.add("fondo-oscuro");
    }
  });

  /* ---------------------------------------------------------------
     JUEGO DE LA BARRA (compartido por barra.html y control.html)
     - Se guarda en localStorage (para que siga igual al reabrir OBS).
     - Se avisa a las demás páginas abiertas de dos formas:
         · BroadcastChannel (aviso instantáneo)
         · evento "storage" (llega cuando otra página cambia localStorage)
     Número: 1, 2, 3... = juego de la lista · 0 = texto por defecto
     --------------------------------------------------------------- */
  var CLAVE_JUEGO = "zonaLetalJuego";
  var canal = null;
  try { canal = new BroadcastChannel("zona-letal-juego"); } catch (e) {}

  var juego = {
    lista: function () { return (C.barra && C.barra.juegos) || []; },
    valido: function (n) { return n === 0 || (n >= 1 && n <= juego.lista().length); },
    nombre: function (n) {
      var l = juego.lista();
      return (n >= 1 && n <= l.length ? l[n - 1] : (C.barra && C.barra.juegoPorDefecto)) || "";
    },
    leer: function () {
      var n = NaN;
      try { n = parseInt(localStorage.getItem(CLAVE_JUEGO), 10); } catch (e) {}
      return juego.valido(n) ? n : 0;
    },
    /* Guarda el juego y avisa a las otras páginas */
    elegir: function (n) {
      if (!juego.valido(n)) return false;
      // Se guarda "número|hora" para que el valor cambie siempre, aunque se repita
      // el mismo juego: así el evento "storage" llega a las demás páginas sí o sí.
      try { localStorage.setItem(CLAVE_JUEGO, n + "|" + Date.now()); } catch (e) {}
      if (canal) { try { canal.postMessage({ juego: n }); } catch (e) {} }
      return true;
    },
    /* Llama a fn(numero) cuando OTRA página cambia el juego */
    escuchar: function (fn) {
      if (canal) {
        canal.addEventListener("message", function (e) {
          var n = e.data && parseInt(e.data.juego, 10);
          if (juego.valido(n)) fn(n);
        });
      }
      window.addEventListener("storage", function (e) {
        if (e.key !== CLAVE_JUEGO) return;
        var n = parseInt(e.newValue, 10);
        if (juego.valido(n)) fn(n);
      });
    }
  };

  window.ZL = { config: C, leer: leer, logo: LOGO_SVG, juego: juego };
})();
