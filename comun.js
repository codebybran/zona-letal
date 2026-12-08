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

  /* ---------------------------------------------------------------
     PRÓXIMOS STREAMS (compartido por control.html, empezando.html
     y final.html)
     Cada stream es { fecha: "AAAA-MM-DD", hora: "HH:MM" } (24 h),
     en la hora local del equipo. Igual que el juego: se guarda en
     localStorage y se avisa con BroadcastChannel + evento "storage".
     Si no hay nada guardado, se usan los de config.js (final.horario):
     cada día de la semana se convierte en su próxima fecha real.
     --------------------------------------------------------------- */
  var CLAVE_HORARIO = "zonaLetalStreams";
  var canalHorario = null;
  try { canalHorario = new BroadcastChannel("zona-letal-streams"); } catch (e) {}

  var DIAS = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
  var MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

  function dos(n) { return (n < 10 ? "0" : "") + n; }
  function sinTildes(t) { return String(t).toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  /* "19:00", "7:00 PM", "7 pm" → "19:00" (o "" si no se entiende) */
  function horaNormal(t) {
    var m = String(t || "").trim().match(/^(\d{1,2})(?::(\d{2}))?\s*([AaPp]\.?\s*[Mm]\.?)?$/);
    if (!m) return "";
    var h = parseInt(m[1], 10), min = parseInt(m[2] || "0", 10);
    if (m[3]) { var pm = /p/i.test(m[3]); if (h === 12) h = 0; if (pm) h += 12; }
    if (h > 23 || min > 59) return "";
    return dos(h) + ":" + dos(min);
  }
  function fechaATexto(d) { return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); }

  function copiaHorario(lista) {
    return (lista || []).map(function (s) {
      return { fecha: String((s && s.fecha) || ""), hora: String((s && s.hora) || "") };
    });
  }
  function horarioDeTexto(texto) {
    try {
      var d = JSON.parse(texto);
      if (d && Array.isArray(d.lista)) return copiaHorario(d.lista);
    } catch (e) {}
    return null;
  }

  var horario = {
    /* Los de config.js, convertidos a fechas reales futuras */
    porDefecto: function (ahora) {
      ahora = ahora || new Date();
      return ((C.final && C.final.horario) || []).map(function (h) {
        var hora = horaNormal(h.hora);
        if (h.fecha) return { fecha: String(h.fecha), hora: hora };   // fecha fija en config.js
        var dia = DIAS.map(sinTildes).indexOf(sinTildes(h.dia || ""));
        if (dia < 0 || !hora) return { fecha: "", hora: hora };
        var d = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(),
                         +hora.slice(0, 2), +hora.slice(3));
        d.setDate(d.getDate() + (dia - d.getDay() + 7) % 7);
        if (d <= ahora) d.setDate(d.getDate() + 7);                  // hoy pero ya pasó: la otra semana
        return { fecha: fechaATexto(d), hora: hora };
      });
    },
    guardado: function () {
      var t = null;
      try { t = localStorage.getItem(CLAVE_HORARIO); } catch (e) {}
      return t ? horarioDeTexto(t) : null;
    },
    leer: function () { return horario.guardado() || horario.porDefecto(); },
    /* Guarda la lista [{fecha, hora}, ...] y avisa a las otras páginas */
    guardar: function (lista) {
      lista = copiaHorario(lista);
      // La hora va dentro para que el valor cambie siempre y "storage" llegue sí o sí
      try { localStorage.setItem(CLAVE_HORARIO, JSON.stringify({ lista: lista, t: Date.now() })); } catch (e) {}
      if (canalHorario) { try { canalHorario.postMessage({ lista: lista }); } catch (e) {} }
      return lista;
    },
    /* Borra lo guardado: vuelven los de config.js */
    restablecer: function () {
      try { localStorage.removeItem(CLAVE_HORARIO); } catch (e) {}
      if (canalHorario) { try { canalHorario.postMessage({ restablecer: true }); } catch (e) {} }
      return horario.porDefecto();
    },
    /* Llama a fn(lista) cuando OTRA página cambia el horario */
    escuchar: function (fn) {
      if (canalHorario) {
        canalHorario.addEventListener("message", function (e) {
          if (!e.data) return;
          if (e.data.restablecer) fn(horario.porDefecto());
          else if (Array.isArray(e.data.lista)) fn(copiaHorario(e.data.lista));
        });
      }
      window.addEventListener("storage", function (e) {
        if (e.key !== CLAVE_HORARIO && e.key !== null) return;
        fn((e.newValue && horarioDeTexto(e.newValue)) || horario.porDefecto());
      });
    },

    /* Fecha (Date local) de un stream, o null si está incompleto */
    fechaDe: function (s) {
      var f = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s && s.fecha || "");
      var h = horaNormal(s && s.hora);
      if (!f || !h) return null;
      var d = new Date(+f[1], +f[2] - 1, +f[3], +h.slice(0, 2), +h.slice(3));
      return isNaN(d) ? null : d;
    },
    /* Streams completos con fecha posterior a "desde" (Date), ordenados.
       Devuelve [{ fecha: Date, stream }] */
    proximos: function (lista, desde) {
      var limite = (desde || new Date()).getTime();
      return lista.map(function (s) { return { fecha: horario.fechaDe(s), stream: s }; })
        .filter(function (x) { return x.fecha && x.fecha.getTime() > limite; })
        .sort(function (a, b) { return a.fecha - b.fecha; });
    },
    /* Date → { dia: "MIÉRCOLES", fecha: "10 DIC", hora: "5:00 PM", texto: "MIÉRCOLES 10 DIC · 5:00 PM" } */
    formato: function (d) {
      var h = d.getHours(), m = d.getMinutes();
      var hora = ((h % 12) || 12) + ":" + dos(m) + (h < 12 ? " AM" : " PM");
      var r = { dia: DIAS[d.getDay()], fecha: d.getDate() + " " + MESES[d.getMonth()], hora: hora };
      r.texto = r.dia + " " + r.fecha + " · " + r.hora;
      return r;
    },
    horaNormal: horaNormal
  };

  window.ZL = { config: C, leer: leer, logo: LOGO_SVG, juego: juego, horario: horario };
})();
