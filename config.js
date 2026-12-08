/* =====================================================================
   ZONA LETAL · ARCHIVO DE CONFIGURACIÓN
   ---------------------------------------------------------------------
   Aquí están TODOS los textos de los overlays.
   Cómo editar:
     - Cambia solo lo que está entre comillas "así".
     - No borres las comas del final de cada línea.
     - Guarda el archivo y en OBS: clic derecho en la fuente > "Actualizar".
   ===================================================================== */

window.ZL_CONFIG = {

  /* ---------- MARCA ---------- */
  nombreCanal: "ZONA LETAL",
  lema: "Cada bala cuenta",
  colorPrincipal: "#e8202e",      // rojo de la marca

  /* Dirección web donde está publicado el paquete (GitHub Pages).
     La guía usa esta dirección para armar los enlaces de OBS. */
  direccionWeb: "https://codebybran.github.io/zona-letal/",

  /* Si pones true, las pantallas grandes (empezando, vuelvo, final)
     tendrán un fondo oscuro propio. Con false quedan transparentes
     para que pongas detrás un video o imagen en OBS. */
  fondoOscuro: true,

  /* ---------- EMPEZANDO PRONTO ---------- */
  empezando: {
    titulo: "EMPEZANDO PRONTO",
    subtitulo: "Carga tu equipo, soldado. La misión está por comenzar.",
    /* La cuenta regresiva va hasta el próximo stream programado
       (los del panel de control, o los de "horario" más abajo). */
    textoAlTerminar: "¡EN VIVO!",
    textoSinStream: "SIN STREAM PROGRAMADO",
    minutosEnVivo: 30                 // tras la hora de inicio, sigue diciendo "¡EN VIVO!" estos minutos
  },

  /* ---------- VUELVO ENSEGUIDA ---------- */
  vuelvo: {
    titulo: "VUELVO ENSEGUIDA",
    subtitulo: "Recargando munición. No abandones tu posición.",
    estado: "PAUSA TÁCTICA"
  },

  /* ---------- GRACIAS POR VER ---------- */
  final: {
    titulo: "GRACIAS POR VER",
    subtitulo: "Misión cumplida. Nos vemos en el próximo despliegue.",
    tituloHorario: "PRÓXIMO STREAM",
    /* Horario por defecto (si no se programó nada en el panel de control).
       Cada día se convierte en su próxima fecha real. También puedes poner
       una fecha fija, así: { fecha: "2026-12-24", hora: "8:00 PM" } */
    horario: [
      { dia: "MARTES",  hora: "7:00 PM" },
      { dia: "JUEVES",  hora: "7:00 PM" },
      { dia: "SÁBADO",  hora: "4:00 PM" }
    ],
    mensajeFinal: "Suscríbete y activa la campanita 🔔"
  },

  /* ---------- MARCO DE CÁMARA ---------- */
  camara: {
    nombre: "ZONA LETAL",
    etiqueta: "EN VIVO"
  },

  /* ---------- BARRA INFERIOR ---------- */
  barra: {
    /* Lista de juegos. Se elige de dos formas:
       - Con el teclado: en OBS, clic derecho en la barra > Interactuar,
         y pulsa 1, 2, 3... (0 vuelve al texto por defecto). Queda guardado.
       - Con el enlace: barra.html?juego=2 → el segundo de la lista.
         Si el enlace trae número, ese manda sobre lo elegido con el teclado.
       Puedes agregar más juegos al final de la lista (entre comillas y con coma). */
    juegos: [
      "Call of Duty: Mobile",           // juego=1
      "Call of Duty: Warzone Mobile",   // juego=2
      "Free Fire",                      // juego=3
      "Fortnite"                        // juego=4
    ],
    /* Lo que se muestra si no se elige ningún juego (o con la tecla 0) */
    juegoPorDefecto: "Shooters en vivo",
    mensajes: [
      "Bienvenidos a ZONA LETAL",
      "Suscríbete y activa la campanita",
      "Escribe !redes en el chat para seguirme",
      "Respeta a todos en el chat",
      "Cada bala cuenta"
    ],
    velocidad: 90,                    // píxeles por segundo del texto que pasa
    redes: [
      { red: "YOUTUBE",   usuario: "@ZonaLetalOps" },
      { red: "TIKTOK",    usuario: "@zonaletal" },
      { red: "INSTAGRAM", usuario: "@zonaletal" },
      { red: "DISCORD",   usuario: "discord.gg/zonaletal" }
    ],
    segundosPorRed: 5                 // cada cuánto cambia la red social
  },

  /* ---------- CONTADOR DE BAJAS Y VICTORIAS ---------- */
  contador: {
    textoBajas: "BAJAS",
    textoVictorias: "VICTORIAS",
    /* Teclas (escribe la letra o número en minúscula). */
    teclas: {
      sumarBaja: "k",
      restarBaja: "j",
      sumarVictoria: "v",
      restarVictoria: "c",
      reiniciar: "0"
    }
  }
};
