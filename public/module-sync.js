/* Harvey Space · Shared Embedded Mode, Theme Sync & Global Focus Clock */
(function () {
  var root = document.documentElement;
  var isEmbedded = false;
  try {
    isEmbedded = window.self !== window.top;
  } catch (e) {
    isEmbedded = true;
  }
  if (isEmbedded) {
    root.dataset.embedded = "true";
  }

  var isReader = Boolean(document.querySelector('link[href*="reader.css"]'));

  function applyTheme(theme) {
    if (theme === "dark") {
      root.dataset.theme = "dark";
    } else if (theme === "light") {
      if (isReader) root.dataset.theme = "paper";
      else delete root.dataset.theme;
    }
  }

  try {
    var saved = localStorage.getItem("harvey.space.theme");
    if (saved === "dark") {
      applyTheme("dark");
    } else if (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    }
  } catch (e) {}

  window.addEventListener("message", function (event) {
    if (event.data && event.data.type === "harvey:theme-change") {
      applyTheme(event.data.theme);
    }
  });

  window.addEventListener("storage", function (event) {
    if (event.key === "harvey.space.theme" && event.newValue) {
      applyTheme(event.newValue);
    }
  });

  /* ========================================================================
     Global Cross-Tab Focus Timer & Floating / Pinned Clock Widget
     ======================================================================== */
  var TIMER_KEY = "harvey.focus.timer.v1";
  var CORNERS = ["bottom-right", "top-right", "top-left", "bottom-left"];
  var CORNER_LABELS = {
    "top-right": "右上",
    "bottom-right": "右下",
    "bottom-left": "左下",
    "top-left": "左上"
  };

  function defaultState() {
    return {
      totalSec: 25 * 60,
      remainSec: 25 * 60,
      running: false,
      endAt: null,
      visible: false,
      mode: "float",
      corner: "bottom-right",
      pos: null,
      lastDoneAt: null,
      updatedAt: 0
    };
  }

  function sanitizeState(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    var total = Math.max(60, Math.min(180 * 60, Math.round(Number(raw.totalSec) || 1500)));
    var running = Boolean(raw.running);
    var endAt = running && typeof raw.endAt === "number" && Number.isFinite(raw.endAt) ? raw.endAt : null;
    if (running && !endAt) running = false;
    var remain = Math.max(0, Math.min(total, Math.round(Number(raw.remainSec))));
    if (!Number.isFinite(remain)) remain = total;
    var mode = raw.mode === "pin" ? "pin" : "float";
    var corner = CORNERS.indexOf(raw.corner) >= 0 ? raw.corner : "bottom-right";
    var pos = null;
    if (raw.pos && typeof raw.pos.x === "number" && typeof raw.pos.y === "number" &&
        Number.isFinite(raw.pos.x) && Number.isFinite(raw.pos.y)) {
      pos = { x: Math.round(raw.pos.x), y: Math.round(raw.pos.y) };
    }
    return {
      totalSec: total,
      remainSec: remain,
      running: running,
      endAt: endAt,
      visible: Boolean(raw.visible),
      mode: mode,
      corner: corner,
      pos: pos,
      lastDoneAt: typeof raw.lastDoneAt === "number" ? raw.lastDoneAt : null,
      updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : 0
    };
  }

  function readState() {
    try {
      var text = localStorage.getItem(TIMER_KEY);
      return text ? sanitizeState(JSON.parse(text)) : defaultState();
    } catch (e) {
      return defaultState();
    }
  }

  function getRemainSec(st) {
    if (st.running && typeof st.endAt === "number") {
      return Math.max(0, Math.ceil((st.endAt - Date.now()) / 1000));
    }
    return Math.max(0, Math.min(st.totalSec, Math.round(st.remainSec)));
  }

  function formatTime(sec) {
    var safe = Math.max(0, Math.floor(sec));
    var m = Math.floor(safe / 60);
    var s = safe % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function playTimerChime() {
    try {
      if (localStorage.getItem("harvey.space.sound") === "off") return;
    } catch (e) {}
    if (typeof window.harveyChime === "function") {
      window.harveyChime("timer");
      return;
    }
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.16);
        gain.gain.setValueAtTime(0.0001, now + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.16 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.16 + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.16);
        osc.stop(now + i * 0.16 + 0.7);
      });
      setTimeout(function () {
        if (ctx.close) ctx.close().catch(function () {});
      }, 1600);
    } catch (e) {}
  }

  var state = readState();
  var listeners = [];
  var channel = null;
  var tickId = null;

  try {
    if (typeof BroadcastChannel === "function") {
      channel = new BroadcastChannel(TIMER_KEY);
      channel.onmessage = function (ev) {
        if (ev && ev.data && ev.data.type === "state") {
          applyExternalState(ev.data.state);
        }
      };
    }
  } catch (e) {}

  function notify() {
    var snapshot = getSnapshot();
    listeners.forEach(function (fn) {
      try { fn(snapshot); } catch (e) {}
    });
    renderClockWidget(snapshot);
  }

  function getSnapshot() {
    var remain = getRemainSec(state);
    return {
      totalSec: state.totalSec,
      remainSec: remain,
      running: state.running,
      endAt: state.endAt,
      visible: state.visible,
      mode: state.mode,
      corner: state.corner,
      pos: state.pos,
      lastDoneAt: state.lastDoneAt,
      updatedAt: state.updatedAt
    };
  }

  function persistState(next) {
    state = sanitizeState(next);
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(state));
    } catch (e) {}
    if (channel) {
      try { channel.postMessage({ type: "state", state: state }); } catch (e) {}
    }
    syncTick();
    notify();
  }

  function applyExternalState(raw) {
    var incoming = sanitizeState(raw);
    if (incoming.updatedAt < state.updatedAt) return;
    state = incoming;
    syncTick();
    notify();
  }

  function handleCompletionIfNeeded() {
    if (!state.running) return false;
    var remain = getRemainSec(state);
    if (remain > 0) return false;
    var now = Date.now();
    var alreadyChimed = state.lastDoneAt && Math.abs(now - state.lastDoneAt) < 4000;
    persistState({
      totalSec: state.totalSec,
      remainSec: 0,
      running: false,
      endAt: null,
      visible: state.visible,
      mode: state.mode,
      corner: state.corner,
      pos: state.pos,
      lastDoneAt: now
    });
    if (!alreadyChimed && !isEmbedded) {
      playTimerChime();
      var noticeEl = document.getElementById("workspace-notice");
      if (noticeEl) {
        noticeEl.textContent = "专注时间完成！起身活动一下喝口水吧。";
        noticeEl.hidden = false;
      }
    }
    return true;
  }

  function syncTick() {
    if (state.running && !tickId) {
      tickId = setInterval(function () {
        if (!handleCompletionIfNeeded()) {
          notify();
        }
      }, 250);
    } else if (!state.running && tickId) {
      clearInterval(tickId);
      tickId = null;
    }
  }

  window.addEventListener("storage", function (event) {
    if (event.key === TIMER_KEY && event.newValue) {
      try {
        applyExternalState(JSON.parse(event.newValue));
      } catch (e) {}
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      state = readState();
      if (!handleCompletionIfNeeded()) {
        syncTick();
        notify();
      }
    }
  });

  var api = {
    getState: getSnapshot,
    format: formatTime,
    subscribe: function (fn) {
      if (typeof fn !== "function") return function () {};
      listeners.push(fn);
      fn(getSnapshot());
      return function () {
        listeners = listeners.filter(function (item) { return item !== fn; });
      };
    },
    setMinutes: function (mins) {
      if (state.running) return;
      var clamped = Math.max(1, Math.min(180, Math.round(Number(mins) || 25)));
      var total = clamped * 60;
      persistState(Object.assign({}, state, {
        totalSec: total,
        remainSec: total,
        running: false,
        endAt: null
      }));
    },
    toggleRun: function () {
      if (state.running) {
        var left = getRemainSec(state);
        persistState(Object.assign({}, state, {
          remainSec: left,
          running: false,
          endAt: null
        }));
      } else {
        var startFrom = getRemainSec(state);
        if (startFrom <= 0) startFrom = state.totalSec;
        persistState(Object.assign({}, state, {
          remainSec: startFrom,
          running: true,
          endAt: Date.now() + startFrom * 1000,
          visible: true
        }));
      }
    },
    reset: function () {
      persistState(Object.assign({}, state, {
        remainSec: state.totalSec,
        running: false,
        endAt: null
      }));
    },
    openWidget: function () {
      persistState(Object.assign({}, state, { visible: true }));
    },
    closeWidget: function () {
      persistState(Object.assign({}, state, { visible: false }));
    },
    toggleMode: function () {
      var nextMode = state.mode === "pin" ? "float" : "pin";
      persistState(Object.assign({}, state, { mode: nextMode }));
    },
    cycleCorner: function () {
      var idx = CORNERS.indexOf(state.corner);
      var nextCorner = CORNERS[(idx + 1) % CORNERS.length];
      persistState(Object.assign({}, state, { mode: "pin", corner: nextCorner }));
    },
    setPosition: function (x, y) {
      persistState(Object.assign({}, state, {
        mode: "float",
        pos: { x: Math.round(x), y: Math.round(y) }
      }));
    }
  };

  window.HarveyFocusTimer = api;

  /* ========================================================================
     Floating / Pinned Clock DOM (Mounted on Top-Level Pages Only)
     ======================================================================== */
  var clockEl = null;
  var els = {};
  var dragging = false;
  var expanded = false;

  function clampPosition(x, y, width, height) {
    var maxX = Math.max(8, window.innerWidth - width - 8);
    var maxY = Math.max(8, window.innerHeight - height - 8);
    return {
      x: Math.max(8, Math.min(maxX, x)),
      y: Math.max(8, Math.min(maxY, y))
    };
  }

  function applyFloatPosition(pos) {
    if (!clockEl) return;
    if (state.mode !== "float" || !pos) {
      clockEl.classList.remove("is-positioned");
      clockEl.style.left = "";
      clockEl.style.top = "";
      return;
    }
    var rect = clockEl.getBoundingClientRect();
    var w = rect.width || (expanded ? 238 : 116);
    var h = rect.height || (expanded ? 148 : 40);
    var clamped = clampPosition(pos.x, pos.y, w, h);
    clockEl.classList.add("is-positioned");
    clockEl.style.left = clamped.x + "px";
    clockEl.style.top = clamped.y + "px";
  }

  function setExpanded(next) {
    var val = Boolean(next);
    if (expanded === val) return;
    expanded = val;
    renderClockWidget(getSnapshot());
    if (expanded && state.mode === "float" && state.pos) {
      requestAnimationFrame(function () {
        applyFloatPosition(state.pos);
      });
    }
  }

  function attachDrag(handleEl, clickOpensExpand) {
    var startX = 0;
    var startY = 0;
    var dragOffsetX = 0;
    var dragOffsetY = 0;
    var dragLastX = 0;
    var dragLastY = 0;
    var dragMoved = false;
    var pointerActive = false;

    handleEl.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      if (e.button !== undefined && e.button !== 0) return;
      pointerActive = true;
      dragMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      if (state.mode === "float") {
        var rect = clockEl.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left;
        dragOffsetY = e.clientY - rect.top;
        dragLastX = rect.left;
        dragLastY = rect.top;
        try { handleEl.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    handleEl.addEventListener("pointermove", function (e) {
      if (!pointerActive || state.mode !== "float") return;
      if (!dragMoved && Math.hypot(e.clientX - startX, e.clientY - startY) < 5) {
        return;
      }
      if (!dragging) {
        dragging = true;
        clockEl.classList.add("is-dragging", "is-positioned");
        document.body.classList.add("harvey-clock-dragging");
      }
      var rect = clockEl.getBoundingClientRect();
      var next = clampPosition(e.clientX - dragOffsetX, e.clientY - dragOffsetY, rect.width, rect.height);
      dragLastX = next.x;
      dragLastY = next.y;
      dragMoved = true;
      clockEl.style.left = next.x + "px";
      clockEl.style.top = next.y + "px";
    });

    function finishPointer(e) {
      if (!pointerActive) return;
      pointerActive = false;
      var wasDragging = dragging;
      dragging = false;
      clockEl.classList.remove("is-dragging");
      document.body.classList.remove("harvey-clock-dragging");
      try { handleEl.releasePointerCapture(e.pointerId); } catch (err) {}
      if (wasDragging && dragMoved) {
        api.setPosition(dragLastX, dragLastY);
      } else if (clickOpensExpand && !dragMoved) {
        setExpanded(true);
      }
    }

    handleEl.addEventListener("pointerup", finishPointer);
    handleEl.addEventListener("pointercancel", function () {
      pointerActive = false;
      dragging = false;
      clockEl.classList.remove("is-dragging");
      document.body.classList.remove("harvey-clock-dragging");
    });
  }

  function mountClockWidget() {
    if (isEmbedded || clockEl || !document.body) return;

    var wrap = document.createElement("aside");
    wrap.id = "harvey-focus-clock";
    wrap.className = "harvey-clock";
    wrap.setAttribute("aria-label", "专注时钟");
    wrap.dataset.expanded = "false";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="harvey-clock__mini" data-hc-mini role="button" tabindex="0" aria-label="展开专注时钟控制面板" title="点击展开控制面板">' +
        '<span class="harvey-clock__dot" aria-hidden="true"></span>' +
        '<output class="harvey-clock__mini-digits" data-hc-mini-digits>25:00</output>' +
        '<span class="harvey-clock__mini-bar" aria-hidden="true"><span class="harvey-clock__mini-bar-fill" data-hc-mini-bar></span></span>' +
      '</div>' +
      '<div class="harvey-clock__panel">' +
        '<div class="harvey-clock__head" data-hc-drag>' +
          '<div class="harvey-clock__status">' +
            '<span class="harvey-clock__grip" aria-hidden="true">⋮⋮</span>' +
            '<span class="harvey-clock__dot" aria-hidden="true"></span>' +
            '<span data-hc-label>专注中</span>' +
          '</div>' +
          '<div class="harvey-clock__head-actions">' +
            '<button type="button" class="harvey-clock__icon-btn harvey-clock__corner-btn" data-hc-corner title="切换固定角落">右下</button>' +
            '<button type="button" class="harvey-clock__icon-btn" data-hc-collapse aria-label="收起为小时钟" title="收起为小时钟">−</button>' +
            '<button type="button" class="harvey-clock__icon-btn harvey-clock__close" data-hc-close aria-label="关闭专注时钟" title="关闭时钟">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="harvey-clock__body">' +
          '<output class="harvey-clock__digits" data-hc-digits title="点击收起为小时钟">25:00</output>' +
          '<div class="harvey-clock__progress" aria-hidden="true"><div class="harvey-clock__progress-fill" data-hc-bar></div></div>' +
          '<div class="harvey-clock__controls">' +
            '<button type="button" class="harvey-clock__btn harvey-clock__btn--primary" data-hc-toggle>暂停</button>' +
            '<button type="button" class="harvey-clock__btn harvey-clock__btn--icon" data-hc-reset aria-label="重置计时" title="重置计时">↺</button>' +
            '<button type="button" class="harvey-clock__btn" data-hc-mode title="切换悬浮或固定位置">固定</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);
    clockEl = wrap;
    els = {
      mini: wrap.querySelector("[data-hc-mini]"),
      miniDigits: wrap.querySelector("[data-hc-mini-digits]"),
      miniBar: wrap.querySelector("[data-hc-mini-bar]"),
      head: wrap.querySelector("[data-hc-drag]"),
      label: wrap.querySelector("[data-hc-label]"),
      digits: wrap.querySelector("[data-hc-digits]"),
      bar: wrap.querySelector("[data-hc-bar]"),
      toggle: wrap.querySelector("[data-hc-toggle]"),
      reset: wrap.querySelector("[data-hc-reset]"),
      mode: wrap.querySelector("[data-hc-mode]"),
      corner: wrap.querySelector("[data-hc-corner]"),
      collapse: wrap.querySelector("[data-hc-collapse]"),
      close: wrap.querySelector("[data-hc-close]")
    };

    els.toggle.addEventListener("click", function () { api.toggleRun(); });
    els.reset.addEventListener("click", function () { api.reset(); });
    els.mode.addEventListener("click", function () { api.toggleMode(); });
    els.corner.addEventListener("click", function () { api.cycleCorner(); });
    els.collapse.addEventListener("click", function () { setExpanded(false); });
    els.digits.addEventListener("click", function () { setExpanded(false); });
    els.close.addEventListener("click", function () {
      expanded = false;
      api.closeWidget();
    });

    els.mini.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setExpanded(true);
      }
    });

    attachDrag(els.mini, true);
    attachDrag(els.head, false);

    document.addEventListener("pointerdown", function (e) {
      if (!expanded || !clockEl || clockEl.hidden) return;
      if (!clockEl.contains(e.target)) {
        setExpanded(false);
      }
    });

    window.addEventListener("resize", function () {
      if (clockEl && !clockEl.hidden && state.mode === "float" && state.pos) {
        applyFloatPosition(state.pos);
      }
    });

    renderClockWidget(getSnapshot());
  }

  function renderClockWidget(snap) {
    if (!clockEl) return;
    clockEl.hidden = !snap.visible;
    if (!snap.visible) {
      expanded = false;
      clockEl.dataset.expanded = "false";
      return;
    }

    var statusKey = snap.running ? "running" : (snap.remainSec === 0 ? "done" : (snap.remainSec < snap.totalSec ? "paused" : "ready"));
    clockEl.dataset.state = statusKey;
    clockEl.dataset.mode = snap.mode;
    clockEl.dataset.corner = snap.corner;
    clockEl.dataset.expanded = expanded ? "true" : "false";

    if (!dragging) {
      applyFloatPosition(snap.pos);
    }

    var text = formatTime(snap.remainSec);
    var ratio = snap.totalSec > 0 ? Math.max(0, Math.min(1, snap.remainSec / snap.totalSec)) : 0;
    var pct = (ratio * 100).toFixed(2) + "%";

    els.miniDigits.textContent = text;
    els.miniBar.style.width = pct;
    els.mini.title = snap.mode === "float" ? "点击展开控制 · 按住拖动位置" : "点击展开控制面板";

    var modeTag = snap.mode === "pin" ? "固定" : "悬浮";
    var statusText = snap.running ? "专注中" : (snap.remainSec === 0 ? "已完成" : (snap.remainSec < snap.totalSec ? "已暂停" : "准备就绪"));
    els.label.textContent = statusText + " · " + modeTag;
    els.digits.textContent = text;
    els.bar.style.width = pct;

    els.toggle.textContent = snap.running ? "暂停" : (snap.remainSec === 0 ? "再来一次" : (snap.remainSec < snap.totalSec ? "继续" : "开始"));
    els.mode.textContent = snap.mode === "pin" ? "悬浮" : "固定";
    els.mode.title = snap.mode === "pin" ? "切换为可拖动悬浮时钟" : "固定到每页角落";
    els.corner.textContent = "定位·" + (CORNER_LABELS[snap.corner] || "右下");
  }

  handleCompletionIfNeeded();
  syncTick();

  if (!isEmbedded) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountClockWidget);
    } else {
      mountClockWidget();
    }
  }
})();
