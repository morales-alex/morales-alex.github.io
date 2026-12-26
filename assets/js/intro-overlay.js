/**
 * IntroOverlay — Cortina editorial con acordeón variable (modo Onda).
 *
 * Módulo aislado: solo consume INTRO_CONFIG (intro-config.js) y no
 * mezcla configuración con la lógica de animación. Usa CSS nativo,
 * transformaciones compuestas y requestAnimationFrame.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function hasSeenIntro(config) {
    if (!config.repeatAfterHours) return false;
    try {
      var seenAt = Number(window.localStorage.getItem(config.storageKey));
      if (!seenAt) return false;
      var elapsed = Date.now() - seenAt;
      return elapsed >= 0 && elapsed < config.repeatAfterHours * 60 * 60 * 1000;
    } catch (error) {
      return false;
    }
  }

  function markIntroSeen(config) {
    if (!config.repeatAfterHours) return;
    try {
      window.localStorage.setItem(config.storageKey, String(Date.now()));
    } catch (error) {
      /* Sense emmagatzematge local la intro simplement es torna a mostrar. */
    }
  }

  function clamp01(value) {
    return value < 0 ? 0 : value > 1 ? 1 : value;
  }

  function lerp(from, to, progress) {
    return from + (to - from) * progress;
  }

  function easeOutCubic(t) {
    var inv = 1 - t;
    return 1 - inv * inv * inv;
  }

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  /**
   * Resuelve una curva cubic-bezier(x1, y1, x2, y2) y devuelve
   * una función y = f(x) evaluable en [0, 1].
   */
  function createCubicBezier(x1, y1, x2, y2) {
    var cx = 3 * x1;
    var bx = 3 * (x2 - x1) - cx;
    var ax = 1 - cx - bx;

    var cy = 3 * y1;
    var by = 3 * (y2 - y1) - cy;
    var ay = 1 - cy - by;

    function sampleX(t) {
      return ((ax * t + bx) * t + cx) * t;
    }

    function sampleY(t) {
      return ((ay * t + by) * t + cy) * t;
    }

    function sampleDerivativeX(t) {
      return (3 * ax * t + 2 * bx) * t + cx;
    }

    function solveT(x) {
      var t = x;
      var i;
      for (i = 0; i < 6; i += 1) {
        var dx = sampleX(t) - x;
        if (Math.abs(dx) < 1e-5) return t;
        var d = sampleDerivativeX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= dx / d;
      }

      var lo = 0;
      var hi = 1;
      t = x;
      for (i = 0; i < 24; i += 1) {
        var value = sampleX(t);
        if (Math.abs(value - x) < 1e-6) return t;
        if (value < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
      return t;
    }

    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return sampleY(solveT(clamp01(x)));
    };
  }

  function createOverlayDom(config) {
    var overlay = document.createElement("div");
    overlay.className = "intro-overlay";
    overlay.id = "intro-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Intro del portafolis");

    var micro = document.createElement("div");
    micro.className = "intro-overlay__micro";
    micro.setAttribute("aria-hidden", "true");

    var microLabel = document.createElement("span");
    microLabel.textContent = config.microLabel || "";
    micro.appendChild(microLabel);

    var microIndex = document.createElement("span");
    microIndex.textContent = config.microIndex || "";
    micro.appendChild(microIndex);

    var name = document.createElement("div");
    name.className = "intro-overlay__name";
    name.setAttribute("role", "img");
    name.setAttribute("aria-label", config.text);
    name.style.fontFamily = config.fontFamily;

    var chars = [];
    var letters = Array.from(config.text);

    letters.forEach(function (character, index) {
      var span = document.createElement("span");
      var isSpace = character === " ";
      span.className = "intro-char" + (isSpace ? " intro-char--space" : "");
      span.setAttribute("aria-hidden", "true");
      span.textContent = isSpace ? "\u00A0" : character;
      name.appendChild(span);
      chars.push({
        el: span,
        index: index,
        isSpace: isSpace
      });
    });

    var skip = document.createElement("button");
    skip.className = "intro-overlay__skip";
    skip.type = "button";
    skip.textContent = config.skipLabel || "Saltar intro";

    overlay.appendChild(micro);
    overlay.appendChild(name);
    overlay.appendChild(skip);

    return {
      overlay: overlay,
      name: name,
      chars: chars,
      skip: skip
    };
  }

  function IntroOverlay(config) {
    this.config = config;
    this.isReduced = reduceMotion.matches;
    this.nodes = null;
    this.rafId = 0;
    this.started = false;
    this.finished = false;
    this.liftRafId = 0;

    var phaseConfig = config.phases;
    var phaseSum = phaseConfig.expand + phaseConfig.compress + phaseConfig.finish;
    this.phaseShares = {
      expand: phaseConfig.expand / phaseSum,
      compress: phaseConfig.compress / phaseSum,
      finish: phaseConfig.finish / phaseSum
    };
    this.asymmetricEase = createCubicBezier.apply(null, config.asymmetricEasing);
  }

  IntroOverlay.prototype.waitForFonts = function () {
    var timeoutMs = this.config.fontWait.timeoutMs;
    var timeout = new Promise(function (resolve) {
      window.setTimeout(resolve, timeoutMs);
    });

    var fonts = window.document.fonts;
    if (!fonts || typeof fonts.load !== "function") {
      return Promise.resolve();
    }

    var ready = fonts
      .load("200 1em 'Clash Display'")
      .then(function () {
        return fonts.ready;
      })
      .catch(function () {
        return undefined;
      });

    return Promise.race([ready, timeout]);
  };

  IntroOverlay.prototype.mount = function () {
    this.nodes = createOverlayDom(this.config);
    document.body.appendChild(this.nodes.overlay);
    root.classList.remove("intro-pending");
    root.classList.add("intro-locked");

    var self = this;
    this.nodes.skip.addEventListener("click", function () {
      self.finish();
    });
    this.onKeyDown = function (event) {
      if (event.key === "Escape") self.finish();
    };
    document.addEventListener("keydown", this.onKeyDown);
  };

  IntroOverlay.prototype.setCharState = function (entry, weight, spacing, blur, opacity) {
    var style = entry.el.style;
    var w = weight.toFixed(1);
    style.fontWeight = w;
    style.fontVariationSettings = "'wght' " + w;
    style.letterSpacing = spacing.toFixed(4) + "em";
    style.opacity = opacity.toFixed(3);
    style.filter = blur > 0.05 ? "blur(" + blur.toFixed(2) + "px)" : "none";
  };

  IntroOverlay.prototype.applyInitialState = function () {
    var cfg = this.config;
    var self = this;
    this.nodes.chars.forEach(function (entry) {
      self.setCharState(
        entry,
        cfg.weight.min,
        cfg.letterSpacing.start,
        cfg.blur.start,
        cfg.opacity.start
      );
    });
  };

  IntroOverlay.prototype.applyFinalState = function () {
    var cfg = this.config;
    var self = this;
    this.nodes.chars.forEach(function (entry) {
      self.setCharState(
        entry,
        cfg.weight.final,
        cfg.letterSpacing.final,
        0,
        1
      );
    });
  };

  IntroOverlay.prototype.evaluateChar = function (entry, localElapsed, duration) {
    var cfg = this.config;
    var share = this.phaseShares;

    if (localElapsed <= 0) {
      this.setCharState(
        entry,
        cfg.weight.min,
        cfg.letterSpacing.start,
        cfg.blur.start,
        cfg.opacity.start
      );
      return;
    }

    if (localElapsed >= duration) {
      this.setCharState(entry, cfg.weight.final, cfg.letterSpacing.final, 0, 1);
      return;
    }

    var progress = localElapsed / duration;
    var expandEnd = share.expand;
    var compressEnd = share.expand + share.compress;

    if (progress < expandEnd) {
      var pExpand = progress / expandEnd;
      var easedExpand = easeOutCubic(pExpand);
      var weight = lerp(cfg.weight.min, cfg.weight.peak, easedExpand);
      var spacing = lerp(cfg.letterSpacing.start, cfg.letterSpacing.open, easedExpand);
      var blur = lerp(cfg.blur.start, cfg.blur.peak, easedExpand);
      var opacity = lerp(cfg.opacity.start, 1, easeOutCubic(clamp01(pExpand / 0.55)));
      this.setCharState(entry, weight, spacing, blur, opacity);
      return;
    }

    if (progress < compressEnd) {
      var pCompress = (progress - expandEnd) / (compressEnd - expandEnd);
      var easedCompress = easeInOutQuad(pCompress);
      var pulledWeight = lerp(cfg.weight.peak, cfg.weight.pullback, easedCompress);
      var pulledSpacing = lerp(cfg.letterSpacing.open, cfg.letterSpacing.tense, easedCompress);
      this.setCharState(entry, pulledWeight, pulledSpacing, 0, 1);
      return;
    }

    var pFinish = (progress - compressEnd) / (1 - compressEnd);
    var easedFinish = this.asymmetricEase(pFinish);
    var finalWeight = lerp(cfg.weight.pullback, cfg.weight.final, easedFinish);
    var finalSpacing = lerp(cfg.letterSpacing.tense, cfg.letterSpacing.final, easedFinish);
    this.setCharState(entry, finalWeight, finalSpacing, 0, 1);
  };

  IntroOverlay.prototype.startAccordion = function () {
    var cfg = this.config;
    var chars = this.nodes.chars;
    var count = chars.length;
    var stagger = cfg.mode === "wave" ? cfg.staggerMs : 0;
    var staggerTotal = stagger * Math.max(0, count - 1);
    var duration = Math.max(cfg.totalDurationMs - staggerTotal, cfg.totalDurationMs * 0.35);
    var self = this;
    var startTime = null;

    this.nodes.name.classList.add("is-ready");
    this.applyInitialState();

    function tick(now) {
      if (startTime === null) startTime = now;
      var elapsed = now - startTime;

      for (var i = 0; i < count; i += 1) {
        var local = elapsed - i * stagger;
        self.evaluateChar(chars[i], local, duration);
      }

      if (elapsed >= cfg.totalDurationMs) {
        self.applyFinalState();
        self.rafId = 0;
        self.liftCurtain();
        return;
      }

      self.rafId = window.requestAnimationFrame(tick);
    }

    this.rafId = window.requestAnimationFrame(tick);
  };

  IntroOverlay.prototype.liftCurtain = function () {
    var cfg = this.config;
    var exit = cfg.exit;
    var overlay = this.nodes.overlay;
    var self = this;
    var startTime = null;
    var delay = Math.max(0, exit.delayMs || 0);
    var duration = Math.max(1, exit.durationMs);
    var target = typeof exit.translateYPercent === "number" ? exit.translateYPercent : -100;

    var step = function (now) {
      if (startTime === null) startTime = now;
      var elapsed = now - startTime;

      if (elapsed < delay) {
        self.liftRafId = window.requestAnimationFrame(step);
        return;
      }

      var progress = clamp01((elapsed - delay) / duration);
      var eased = self.asymmetricEase(progress);
      var y = target * eased;
      overlay.style.transform = "translate3d(0, " + y.toFixed(3) + "%, 0)";

      if (progress < 1) {
        self.liftRafId = window.requestAnimationFrame(step);
        return;
      }

      self.finish();
    };

    this.liftRafId = window.requestAnimationFrame(step);
  };

  IntroOverlay.prototype.finish = function () {
    if (this.finished) return;
    markIntroSeen(this.config);

    if (this.onKeyDown) {
      document.removeEventListener("keydown", this.onKeyDown);
      this.onKeyDown = null;
    }

    if (!this.nodes) {
      this.finished = true;
      root.classList.remove("intro-pending");
      root.classList.remove("intro-locked");
      return;
    }

    this.finished = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.liftRafId) {
      window.cancelAnimationFrame(this.liftRafId);
      this.liftRafId = 0;
    }

    var overlay = this.nodes.overlay;
    overlay.style.pointerEvents = "none";
    overlay.style.transform = "translate3d(0, -100%, 0)";
    overlay.setAttribute("aria-hidden", "true");
    root.classList.remove("intro-locked");

    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }

    document.dispatchEvent(new CustomEvent("intro:complete"));
  };

  IntroOverlay.prototype.init = function () {
    if (this.isReduced || !this.config || hasSeenIntro(this.config)) {
      root.classList.remove("intro-pending");
      root.classList.remove("intro-locked");
      return;
    }

    this.mount();

    var self = this;
    this.waitForFonts().then(function () {
      if (self.started || self.finished) return;
      self.started = true;
      self.startAccordion();
    });
  };

  function boot() {
    var config = window.INTRO_CONFIG;
    if (!config) {
      root.classList.remove("intro-pending");
      return;
    }

    var intro = new IntroOverlay(config);
    intro.init();

    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener("change", function (event) {
        if (event.matches) intro.finish();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }

  window.IntroOverlay = IntroOverlay;
})();
