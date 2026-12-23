/* GTA VI UI kit: list / tab controller (pass 4).
 *
 * Reproduces the native fwui behaviour documented in ../interaction-logic.md and ../data/interaction.json:
 *   - key / d-pad / stick repeat: fire on press, wait 350 ms, then every 150 ms; first repeat ~500 ms after
 *     the press; no acceleration (processor 0x63e25320) [C; first-repeat timing I-high]
 *   - sliders repeat 150 ms then every 75 ms (0xdf2290a9) [C]; LB/RB/accept/back never repeat [C]
 *   - stick counts as a press at |v| >= 0.5 [C]
 *   - linear step that skips unfocusable rows; wrap only when the list opts in (WRAPPING_Y); a held
 *     repeat wraps too [C / I-medium]; without wrap focus stays put
 *   - follow-focus scrolling with 2 rows of padding, 0.75 s quadratic ease-out, retargeting from the
 *     current position [C]
 *   - row entrance cascade, 33 ms stagger (CSS classes in components.css) [C]
 *   - tabs: LB/RB +-1, no repeat, no wrap by default [C / I-medium]
 *   - sounds: the game's PAUSE_MENU_SOUNDSET (or any soundset folder in ../assets/sounds) [C names]
 * No dependencies. Works with keyboard, mouse/wheel and the Gamepad API.
 * Usage: see kit/README.md.
 */
(function (global) {
  'use strict';

  var CFG = {
    repeat: { delay: 350, rate: 150 },            // menu nav
    slider: { delay: 150, rate: 75 },              // GAME_MENU_INCREASE/DECREASE_SLIDER
    stickPress: 0.5,
    scrollPadding: 2,
    scrollMs: 750,
    stagger: 0.033,
    soundBase: '../assets/sounds/',
    soundset: 'PAUSE_MENU_SOUNDSET',
    volume: 0.8,
    sounds: { up: 'NAV_UP', down: 'NAV_DOWN', left: 'NAV_LEFT', right: 'NAV_RIGHT', accept: 'ACCEPT',
              back: 'BACK', error: 'NAV_ERROR', lb: 'BUMPER_LEFT', rb: 'BUMPER_RIGHT' }
  };

  // ------------------------------------------------------------------ sound
  var cache = {};
  function play(action, soundset) {
    if (!CFG.volume) return;
    var name = CFG.sounds[action];
    if (!name) return;
    var url = CFG.soundBase + (soundset || CFG.soundset) + '/' + name + '.opus';
    var a = cache[url];
    if (!a) { a = cache[url] = new Audio(url); a.preload = 'auto'; }
    var n = a.cloneNode();               // let rapid repeats overlap like the game's one-shots
    n.volume = CFG.volume;
    n.play().catch(function () {});      // autoplay may be blocked until the first user gesture
  }

  // ------------------------------------------------------------------ easing
  var easeQuadOut = function (t) { return t * (2 - t); };   // EASE_quadratic_EO [C]

  // ------------------------------------------------------------------ input router with native repeat
  var Input = {
    target: null,       // object with handle(action, info)
    held: {},           // action -> {t0, next, profile, source}
    pads: {},
    attach: function () {
      if (this._on) return; this._on = true;
      var self = this;
      addEventListener('keydown', function (e) {
        var a = KEYS[e.key];
        if (!a) return;
        e.preventDefault();
        if (e.repeat) return;                  // ignore OS auto-repeat; we generate the game's own
        self.press(a, 'key:' + e.key);
      });
      addEventListener('keyup', function (e) { var a = KEYS[e.key]; if (a) self.release(a, 'key:' + e.key); });
      addEventListener('blur', function () { for (var k in self.held) { clearTimeout(self.held[k].timer); clearInterval(self.held[k].timer); } self.held = {}; });
      requestAnimationFrame(function loop(ts) { self.tick(ts); requestAnimationFrame(loop); });
    },
    profileFor: function (a) {
      if (a === 'left' || a === 'right') {
        var t = this.target && this.target.focusedControl && this.target.focusedControl();
        if (t === 'slider') return CFG.slider;
      }
      return REPEATS[a] ? CFG.repeat : null;
    },
    press: function (a, src) {
      if (this.held[a]) return;
      var p = this.profileFor(a), self = this, h = this.held[a] = { src: src, p: p };
      this.emit(a, false);                       // fire on press
      if (!p) return;
      // WAIT delay, then WAIT+ACTIVATE every rate ms: first repeat at delay + rate (~500 ms), then every rate ms.
      // Timers (not rAF) keep the cadence exact and running in background tabs.
      h.timer = setTimeout(function () {
        if (self.held[a] !== h) return;
        self.emit(a, true);
        h.timer = setInterval(function () { if (self.held[a] === h) self.emit(a, true); }, p.rate);
      }, p.delay + p.rate);
    },
    release: function (a, src) {
      var h = this.held[a];
      if (h && h.src === src) { clearTimeout(h.timer); clearInterval(h.timer); delete this.held[a]; }
    },
    emit: function (a, isRepeat) { if (this.target) this.target.handle(a, { repeat: isRepeat }); },
    tick: function () { this.pollPads(); },
    pollPads: function () {
      if (!navigator.getGamepads) return;
      var gp = navigator.getGamepads();
      for (var i = 0; i < gp.length; i++) {
        var g = gp[i]; if (!g) continue;
        var st = {};
        PAD.forEach(function (m) { if (g.buttons[m[0]] && g.buttons[m[0]].pressed) st[m[1]] = 1; });
        var x = g.axes[0] || 0, y = g.axes[1] || 0;          // |v| >= 0.5 counts as a nav press [C]
        if (y <= -CFG.stickPress) st.up = 1; if (y >= CFG.stickPress) st.down = 1;
        if (x <= -CFG.stickPress) st.left = 1; if (x >= CFG.stickPress) st.right = 1;
        var prev = this.pads[i] || {};
        for (var k in st) if (!prev[k]) this.press(k, 'pad' + i);
        for (var k2 in prev) if (!st[k2]) this.release(k2, 'pad' + i);
        this.pads[i] = st;
      }
    }
  };
  var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right',
               Enter: 'accept', ' ': 'accept', Escape: 'back', Backspace: 'back', q: 'lb', e: 'rb', PageUp: 'lb', PageDown: 'rb' };
  var PAD = [[0, 'accept'], [1, 'back'], [4, 'lb'], [5, 'rb'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
  var REPEATS = { up: 1, down: 1, left: 1, right: 1 };

  // ------------------------------------------------------------------ list
  function GtaList(el, opts) {
    if (!(this instanceof GtaList)) return new GtaList(el, opts);
    opts = opts || {};
    this.el = el;
    this.wrap = opts.wrap !== undefined ? opts.wrap : el.hasAttribute('data-wrap');   // WRAPPING_Y opt-in [C]
    this.soundset = opts.soundset || el.getAttribute('data-soundset') || null;
    this.padding = opts.scrollPadding !== undefined ? opts.scrollPadding : CFG.scrollPadding;
    this.remember = !!opts.rememberFocus;            // RESTORE_FOCUS_ON_NAVIGABLE_NAV (opt-in) [C]
    this.onAccept = opts.onAccept || function () {};
    this.onBack = opts.onBack || function () {};
    this.onChange = opts.onChange || function () {};
    this.onFocus = opts.onFocus || function () {};
    this.tabs = opts.tabs || null;
    this.viewport = el.closest('.gta-scroll');
    this.scrollY = 0; this._tw = null;
    this.index = -1;
    var self = this;
    el.addEventListener('mousemove', function (e) { var r = e.target.closest('.gta-row'); if (r) { var i = self.rows().indexOf(r); if (i >= 0 && i !== self.index) self.focus(i, 0, true); } });
    el.addEventListener('click', function (e) { var r = e.target.closest('.gta-row'); if (r) { self.focus(self.rows().indexOf(r), 0, true); self.handle('accept', {}); } });
    (this.viewport || el).addEventListener('wheel', function (e) { e.preventDefault(); self.handle(e.deltaY > 0 ? 'down' : 'up', { wheel: true }); }, { passive: false });
    this.focus(this.firstFocusable(1), 0, true);
  }
  GtaList.prototype = {
    rows: function () { return Array.prototype.slice.call(this.el.querySelectorAll(':scope > .gta-row')); },
    focusable: function (r) { return r && !r.hidden && !r.hasAttribute('data-unfocusable'); },
    firstFocusable: function (d) {
      var rs = this.rows(), i = d > 0 ? 0 : rs.length - 1;
      for (; i >= 0 && i < rs.length; i += d) if (this.focusable(rs[i])) return i;
      return -1;
    },
    activate: function () { Input.attach(); Input.target = this; if (this.remember && this._saved >= 0) this.focus(this._saved, 0, true); return this; },
    deactivate: function () { this._saved = this.index; if (Input.target === this) Input.target = null; },
    focusedRow: function () { return this.rows()[this.index]; },
    focusedControl: function () { var r = this.focusedRow(); return r && r.getAttribute('data-control'); },
    focus: function (i, dir, silent) {
      var rs = this.rows();
      if (i < 0 || i >= rs.length) return;
      rs.forEach(function (r, k) { r.classList.toggle('is-focused', k === i); });   // style swap, no tween [C]
      this.index = i;
      this.follow(i, dir || 0);
      if (!silent) this.onFocus(i, rs[i]);
    },
    // linear step (class_14631ad00::vf97 -> sub_142a364b0) [C]
    step: function (d) {
      var rs = this.rows(), i = this.index + d;
      while (i >= 0 && i < rs.length) { if (this.focusable(rs[i])) return i; i += d; }
      if (!this.wrap) return -1;                      // focus stays; boundary event
      return d > 0 ? this.firstFocusable(1) : this.firstFocusable(-1);
    },
    // follow-focus with padding rows (sub_142a3f5c0 -> sub_142a3f730) [C]
    follow: function (i, dir) {
      if (!this.viewport) return;
      var rs = this.rows(), t = i;
      if (dir < 0) t = Math.max(i - this.padding, 0);
      else if (dir > 0) t = Math.min(i + this.padding, rs.length - 1);
      var r = rs[t], vh = this.viewport.clientHeight;
      var top = r.offsetTop, bot = top + r.offsetHeight, target = this._target !== undefined ? this._target : this.scrollY;
      var cur = rs[i], ctop = cur.offsetTop, cbot = ctop + cur.offsetHeight;  // the focused row itself must be visible
      if (dir === 0) { top = ctop; bot = cbot; }
      var nt = target;
      if (top < nt) nt = top; else if (bot > nt + vh) nt = bot - vh;
      if (ctop < nt) nt = ctop; else if (cbot > nt + vh) nt = cbot - vh;
      var max = Math.max(this.el.offsetHeight - vh, 0);
      nt = Math.max(0, Math.min(nt, max));
      if (nt !== target) this.scrollTo(nt, dir === 0);
      this.updateBar();
    },
    // tween: pos = base + remaining * (1 - e); a new scroll restarts from the current position [C]
    scrollTo: function (y, instant) {
      this._target = y;
      var self = this, from = this.scrollY, t0 = performance.now();
      cancelAnimationFrame(this._tw);
      if (instant) { this.scrollY = y; this.apply(); return; }
      (function tick(now) {
        var k = Math.min((now - t0) / CFG.scrollMs, 1);
        self.scrollY = from + (y - from) * easeQuadOut(k);
        self.apply();
        if (k < 1) self._tw = requestAnimationFrame(tick);
      })(t0);
    },
    apply: function () { this.el.style.transform = 'translateY(' + (-this.scrollY) + 'px)'; this.updateBar(); },
    updateBar: function () {
      var bar = this.viewport && this.viewport.querySelector('.gta-scrollbar__nub');
      if (!bar) return;
      var vh = this.viewport.clientHeight, ch = Math.max(this.el.offsetHeight, 1);
      var h = Math.min(1, vh / ch), max = Math.max(ch - vh, 1);
      bar.style.height = (h * 100) + '%';
      bar.style.top = ((1 - h) * (this.scrollY / max) * 100) + '%';
      bar.parentNode.style.display = h >= 1 ? 'none' : '';
    },
    handle: function (a, info) {
      var r = this.focusedRow();
      if (a === 'up' || a === 'down') {
        var d = a === 'up' ? -1 : 1, j = this.step(d);
        if (j < 0) return;                            // edge without wrap: no move, no sound [I]
        this.focus(j, d); play(a, this.soundset);
        return;
      }
      if (a === 'left' || a === 'right') {
        var c = this.focusedControl(), d2 = a === 'left' ? -1 : 1;
        if (!c) return;
        if (r.classList.contains('is-disabled')) { play('error', this.soundset); return; }
        if (c === 'slider') {
          var v = parseFloat(r.style.getPropertyValue('--value') || r.getAttribute('data-value') || .5), st = parseFloat(r.getAttribute('data-step') || .1);
          var nv = Math.max(0, Math.min(1, Math.round((v + d2 * st) * 1000) / 1000));
          if (nv === v) return;
          r.style.setProperty('--value', nv); r.setAttribute('data-value', nv);
          var lab = r.querySelector('.gta-slider__value'); if (lab) lab.textContent = Math.round(nv * 100);
          play(a, this.soundset); this.onChange(this.index, nv, r);
        } else if (c === 'toggle') {
          var tg = r.querySelector('.gta-toggle'), on = (d2 > 0);
          if (tg.classList.contains('is-on') === on) return;
          tg.classList.toggle('is-on', on); play(a, this.soundset); this.onChange(this.index, on, r);
        } else if (c === 'stepper') {
          var opts = JSON.parse(r.getAttribute('data-options') || '[]'), k = parseInt(r.getAttribute('data-i') || '0', 10);
          k = (k + d2 + opts.length) % opts.length;                        // stepper wraps [I]
          r.setAttribute('data-i', k);
          var sv = r.querySelector('.gta-stepper__value'); if (sv) sv.textContent = opts[k];
          var sx = r.querySelector('.gta-stepper__x'); if (sx) sx.textContent = k + 1;
          play(a, this.soundset); this.onChange(this.index, opts[k], r);
        }
        return;
      }
      if (a === 'accept') {
        if (!r) return;
        if (r.classList.contains('is-disabled')) { play('error', this.soundset); return; }
        if (this.focusedControl() === 'checkbox') { var cb = r.querySelector('.gta-checkbox'); cb.classList.toggle('is-checked'); this.onChange(this.index, cb.classList.contains('is-checked'), r); }
        if (this.focusedControl() === 'toggle') { var t2 = r.querySelector('.gta-toggle'); t2.classList.toggle('is-on'); this.onChange(this.index, t2.classList.contains('is-on'), r); }
        play('accept', this.soundset); this.onAccept(this.index, r);
        return;
      }
      if (a === 'back') { play('back', this.soundset); this.onBack(); return; }
      if ((a === 'lb' || a === 'rb') && this.tabs) this.tabs.handle(a, info);
    },
    // row cascade: x -20 -> 0 (0.1 s) or y variant (0.2 s), 33 ms stagger [C]
    enter: function (variant, delay) {
      var cls = variant === 'down' ? 'is-entering-down' : 'is-entering', el = this.el;
      this.rows().forEach(function (r, k) { r.style.setProperty('--i', k); });
      el.style.setProperty('--list-delay', (delay || 0) + 's');
      el.classList.remove('is-entering', 'is-entering-down'); void el.offsetWidth; el.classList.add(cls);
    }
  };

  // ------------------------------------------------------------------ tabs
  function GtaTabs(el, opts) {
    if (!(this instanceof GtaTabs)) return new GtaTabs(el, opts);
    opts = opts || {};
    this.el = el; this.wrap = !!opts.wrap;                     // default off [I-medium]
    this.soundset = opts.soundset || null;
    this.onChange = opts.onChange || function () {};
    var self = this;
    this.tabs().forEach(function (t, i) { t.addEventListener('click', function () { self.select(i); }); });
    var g = el.querySelectorAll('.gta-tabs__glyph');
    if (g[0]) g[0].addEventListener('click', function () { self.handle('lb'); });
    if (g[1]) g[1].addEventListener('click', function () { self.handle('rb'); });
    this.index = Math.max(0, this.tabs().findIndex(function (t) { return t.classList.contains('is-active'); }));
  }
  GtaTabs.prototype = {
    tabs: function () { return Array.prototype.slice.call(this.el.querySelectorAll('.gta-tab')); },
    select: function (i, silent) {
      var ts = this.tabs(); if (i < 0 || i >= ts.length || i === this.index) return;
      ts.forEach(function (t, k) { t.classList.toggle('is-active', k === i); });   // 0.1 s shard cross-fade in CSS [C]
      var d = i > this.index ? 'rb' : 'lb';
      this.index = i;
      if (!silent) play(d, this.soundset);
      this.onChange(i, ts[i]);
    },
    // ItemNavigatePage: +-1 per press, never repeats [C]
    handle: function (a) {
      var n = this.tabs().length, i = this.index + (a === 'rb' ? 1 : -1);
      if (i < 0 || i >= n) { if (!this.wrap) return; i = (i + n) % n; }
      this.select(i);
    }
  };

  global.GtaUI = { config: CFG, input: Input, List: GtaList, Tabs: GtaTabs, play: play, easeQuadOut: easeQuadOut };
})(window);
