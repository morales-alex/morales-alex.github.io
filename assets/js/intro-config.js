/**
 * INTRO_CONFIG — Parámetros centralizados de la intro "Cortina".
 *
 * Todo el comportamiento visual de la intro se afina desde aquí.
 * El motor de animación vive aislado en intro-overlay.js y no
 * contiene valores mágicos propios.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang.indexOf("en") === 0 ? "en" : "ca";

  var INTRO_CONFIG = {
    /* Texto exacto que aparece en la cortina. */
    text: "Àlex Morales Luna",

    /* Familia display variable (Clash Display 200–700). */
    fontFamily: "'Clash Display', sans-serif",

    /* 'wave' = acordeón por caracteres en cascada (WAVE).
       'block' = mismo recorrido de peso/tracking, pero sincronizado
       como bloque (sin desfase entre caracteres). */
    mode: "wave",

    /* Desfase entre caracteres (ms). Solo aplica en modo 'wave'. */
    staggerMs: 35,

    /* Duración total del acordeón (ms), incluyendo la cascada.
       La elevación de la cortina se calibra aparte en `exit`. */
    totalDurationMs: 1650,

    /* Reparto de la duración de cada carácter entre las 3 fases.
       Deben sumar 1. Se normalizan automáticamente. */
    phases: {
      /* "Voy": entra nitidez, el peso sube y el tracking se abre. */
      expand: 0.34,
      /* "Vuelvo": el peso retrocede y el tracking se tensa. */
      compress: 0.24,
      /* Remate asimétrico hasta el estado final. */
      finish: 0.42
    },

    /* Eje variable wght (Clash Display admite 200–700). */
    weight: {
      min: 200,
      peak: 700,
      pullback: 300,
      final: 600
    },

    /* Tracking en em para cada hito del acordeón. */
    letterSpacing: {
      start: -0.075,
      open: -0.018,
      tense: -0.088,
      final: -0.045
    },

    /* Entrada de nitidez: desenfoque inicial en px hasta 0. */
    blur: {
      start: 5,
      peak: 0
    },

    /* Opacidad inicial de cada carácter al arrancar su fase. */
    opacity: {
      start: 0
    },

    /* Curva asimétrica del remate y de la elevación de la cortina. */
    asymmetricEasing: [0.88, 0, 0.12, 1],

    /* Salida de la cortina (separada del acordeón). */
    exit: {
      durationMs: 900,
      delayMs: 0,
      /* Porcentaje de desplazamiento vertical (hacia arriba). */
      translateYPercent: -100
    },

    /* Espera máxima a document.fonts.ready antes de arrancar el motor. */
    fontWait: {
      timeoutMs: 400
    },

    /* Torna a mostrar la intro passades aquestes hores (24 = un cop al dia).
       Posa 0 per mostrar-la sempre. */
    repeatAfterHours: 24,
    storageKey: "intro-seen-at",

    /* Micro-etiquetas discretas de la cortina (mono, 11px). */
    microLabel: lang === "en" ? "COMPUTER ENGINEERING STUDENT" : "ESTUDIANT D'ENGINYERIA INFORMÀTICA",
    microIndex: lang === "en" ? "PORTFOLIO / 2026" : "PORTFOLIS / 2026",
    skipLabel: lang === "en" ? "Skip intro" : "Saltar intro"
  };

  window.INTRO_CONFIG = Object.freeze(INTRO_CONFIG);
})();
