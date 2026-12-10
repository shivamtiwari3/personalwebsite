/* Shivam Tiwari — small bits of joy. No frameworks, no trackers. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Reveal on scroll ---------- */
  (function reveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Typewriter rotator ---------- */
  (function rotator() {
    var el = $(".rotator");
    if (!el) return;
    var words;
    try { words = JSON.parse(el.getAttribute("data-words")); } catch (e) { return; }
    if (!words || words.length < 2 || reduceMotion) return;
    var i = 0, chars = words[0].length, deleting = true;
    function tick() {
      var word = words[i];
      if (deleting) {
        chars--;
        el.textContent = word.slice(0, chars);
        if (chars <= 0) { deleting = false; i = (i + 1) % words.length; return setTimeout(tick, 280); }
        return setTimeout(tick, 28);
      }
      word = words[i];
      chars++;
      el.textContent = word.slice(0, chars);
      if (chars >= word.length) { deleting = true; return setTimeout(tick, 2200); }
      setTimeout(tick, 55);
    }
    setTimeout(tick, 2600);
  })();

  /* ---------- Abu Dhabi clock ---------- */
  (function clock() {
    var t = $("#ad-time"), s = $("#ad-status");
    if (!t) return;
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dubai" });
    } catch (e) { return; }
    function hourInAD() {
      // Abu Dhabi is UTC+4 all year (no daylight saving).
      return (new Date().getUTCHours() + 4) % 24;
    }
    function update() {
      t.textContent = fmt.format(new Date());
      var h = hourInAD(), msg;
      if (h >= 0 && h < 6) msg = "Probably asleep. Or fixing a bug. Hard to tell.";
      else if (h < 10) msg = "Probably planning the day.";
      else if (h < 18) msg = "Probably building something.";
      else if (h < 22) msg = "Probably tinkering on a side project.";
      else msg = "Probably reading about AI in bed.";
      if (s) s.textContent = msg;
    }
    update();
    setInterval(update, 30000);
  })();

  /* ---------- Confetti (tiny, DOM-based) ---------- */
  function confetti(x, y, opts) {
    if (reduceMotion) return;
    opts = opts || {};
    var bits = opts.bits || ["✨", "🤖", "🚀", "⭐", "🎉", "💬"];
    var n = opts.count || 18;
    for (var k = 0; k < n; k++) {
      var s = document.createElement("span");
      s.className = "confetti";
      s.textContent = bits[Math.floor(Math.random() * bits.length)];
      var angle = Math.random() * Math.PI * 2;
      var dist = 70 + Math.random() * 120;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      s.style.setProperty("--dy", Math.sin(angle) * dist - 60 + "px");
      s.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
      document.body.appendChild(s);
      setTimeout(function (node) { return function () { node.remove(); }; }(s), 1100);
    }
  }

  /* ---------- Polaroid poke ---------- */
  (function polaroid() {
    var p = $("#polaroid"), cap = $("#polaroid-caption");
    if (!p) return;
    var lines = [
      "me, probably talking about AI again",
      "ok, that tickles",
      "you found the confetti button",
      "still more fun than a résumé",
      "fine. one more.",
      "you should see me on stage",
    ];
    var n = 0;
    p.addEventListener("click", function (e) {
      n++;
      if (cap) cap.textContent = lines[n % lines.length];
      var r = p.getBoundingClientRect();
      confetti(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
      p.classList.remove("boing");
      void p.offsetWidth;
      p.classList.add("boing");
    });
  })();

  /* ---------- Draggable stickers ---------- */
  (function stickers() {
    $$("[data-drag]").forEach(function (el) {
      var startX = 0, startY = 0, baseX = 0, baseY = 0, dragging = false;
      el.addEventListener("pointerdown", function (e) {
        dragging = true;
        el.setPointerCapture(e.pointerId);
        startX = e.clientX; startY = e.clientY;
        el.classList.add("is-dragging");
        document.body.classList.add("has-dragged");
      });
      el.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        el.style.setProperty("--tx", baseX + e.clientX - startX + "px");
        el.style.setProperty("--ty", baseY + e.clientY - startY + "px");
      });
      function end(e) {
        if (!dragging) return;
        dragging = false;
        baseX += e.clientX - startX; baseY += e.clientY - startY;
        el.classList.remove("is-dragging");
      }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("dblclick", function () {
        baseX = 0; baseY = 0;
        el.style.setProperty("--tx", "0px");
        el.style.setProperty("--ty", "0px");
      });
    });
  })();

  /* ---------- ShivamBot: a tiny, fully scripted agent ---------- */
  (function bot() {
    var dataEl = $("#bot-data"), log = $("#chat-log"), chipsEl = $("#chat-chips"), form = $("#chat-form"), input = $("#chat-input");
    if (!dataEl || !log) return;
    var data;
    try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
    var intents = data.intents || [];
    var asked = {};
    var busy = false;

    function scrollDown() { log.scrollTop = log.scrollHeight; }

    function bubble(who, text, links) {
      var row = document.createElement("div");
      row.className = "msg msg--" + who;
      var b = document.createElement("div");
      b.className = "msg-bubble";
      b.textContent = text;
      if (links && links.length) {
        var l = document.createElement("div");
        l.className = "msg-links";
        links.forEach(function (lk) {
          var a = document.createElement("a");
          a.href = lk.url;
          a.textContent = lk.label + (/^https?:/.test(lk.url) ? " ↗" : " →");
          if (/^https?:/.test(lk.url)) { a.target = "_blank"; a.rel = "noopener"; }
          l.appendChild(a);
        });
        b.appendChild(l);
      }
      row.appendChild(b);
      log.appendChild(row);
      scrollDown();
      return row;
    }

    function typing() {
      var row = document.createElement("div");
      row.className = "msg msg--bot";
      row.innerHTML = '<div class="msg-bubble msg-typing" aria-label="ShivamBot is typing"><i></i><i></i><i></i></div>';
      log.appendChild(row);
      scrollDown();
      return row;
    }

    function reply(text, links) {
      busy = true;
      var t = typing();
      var delay = reduceMotion ? 150 : Math.min(1400, 450 + text.length * 6);
      setTimeout(function () {
        t.remove();
        bubble("bot", text, links);
        busy = false;
        renderChips();
      }, delay);
    }

    function answer(intent) {
      asked[intent.id] = true;
      reply(intent.answer, intent.links);
      if (Object.keys(asked).length === intents.length) {
        setTimeout(function () {
          var n = intents.length;
          bubble("bot", "That's everything I know. " + n + " out of " + n + ", nothing made up. 🎉 You're officially an expert on me now.");
          var r = $("#chat").getBoundingClientRect();
          confetti(r.left + r.width / 2, r.top + r.height / 3, { count: 26 });
        }, 2000);
      }
    }

    function match(text) {
      var words = text.toLowerCase().replace(/[^a-z0-9\s.']/g, " ").split(/\s+/).filter(Boolean);
      var best = null, bestScore = 0;
      intents.forEach(function (it) {
        var score = 0;
        (it.keywords || []).forEach(function (k) {
          if (words.indexOf(k) !== -1) score += k.length > 3 ? 2 : 1;
        });
        if (score > bestScore) { bestScore = score; best = it; }
      });
      return bestScore >= 2 ? best : null;
    }

    function renderChips() {
      chipsEl.innerHTML = "";
      var left = intents.filter(function (it) { return !asked[it.id]; });
      if (!left.length) left = intents.slice(0, 3);
      left.slice(0, 4).forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = it.chip;
        b.addEventListener("click", function () {
          if (busy) return;
          bubble("me", it.chip);
          answer(it);
          chipsEl.innerHTML = "";
        });
        chipsEl.appendChild(b);
      });
      scrollDown();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = (input.value || "").trim();
      if (!q || busy) return;
      input.value = "";
      bubble("me", q);
      chipsEl.innerHTML = "";
      var it = match(q);
      if (it) answer(it);
      else reply(data.fallback, data.fallback_links);
    });

    bubble("bot", data.greeting);
    renderChips();
  })();

  /* ---------- Fresh off GitHub (live, cached, with graceful fallback) ---------- */
  (function github() {
    var list = $("#gh-list");
    if (!list) return;
    var KEY = "gh-repos-v1";
    var skip = ["shivamtiwari3", "personalwebsite"];

    function ago(iso) {
      var d = (Date.now() - new Date(iso).getTime()) / 86400000;
      if (d < 1) return "today";
      if (d < 2) return "yesterday";
      if (d < 30) return Math.floor(d) + " days ago";
      if (d < 365) return Math.floor(d / 30) + " mo ago";
      return Math.floor(d / 365) + " yr ago";
    }

    function render(repos) {
      var picks = repos.filter(function (r) { return !r.fork && skip.indexOf(r.name) === -1; }).slice(0, 4);
      if (!picks.length) return;
      list.innerHTML = "";
      picks.forEach(function (r) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = r.html_url; a.target = "_blank"; a.rel = "noopener";
        var name = document.createElement("strong");
        name.textContent = r.name;
        var meta = document.createElement("span");
        meta.textContent = [r.language, "pushed " + ago(r.pushed_at)].filter(Boolean).join(" · ");
        a.appendChild(name); a.appendChild(meta);
        li.appendChild(a);
        list.appendChild(li);
      });
    }

    try {
      var cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (cached && Date.now() - cached.t < 30 * 60 * 1000) return render(cached.d);
    } catch (e) { /* ignore */ }

    if (!window.fetch) return;
    fetch("https://api.github.com/users/shivamtiwari3/repos?sort=pushed&per_page=20", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!Array.isArray(d)) return;
        var slim = d.map(function (r) { return { name: r.name, fork: r.fork, html_url: r.html_url, language: r.language, pushed_at: r.pushed_at }; });
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: slim })); } catch (e) { /* ignore */ }
        render(slim);
      })
      .catch(function () { /* keep the friendly fallback */ });
  })();

  /* ---------- Konami code → party mode ---------- */
  (function konami() {
    var seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    var pos = 0;
    document.addEventListener("keydown", function (e) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === seq[pos] ? pos + 1 : (k === seq[0] ? 1 : 0);
      if (pos === seq.length) {
        pos = 0;
        document.body.classList.toggle("party");
        confetti(window.innerWidth / 2, window.innerHeight / 3, { count: 40, bits: ["🎉", "🥳", "✨", "🪩", "🤖"] });
      }
    });
  })();

  /* ---------- Copy buttons: data-copy="text" or data-copy-target="#id" ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }
  function flash(btn, msg) {
    var old = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", old);
    btn.textContent = msg;
    setTimeout(function () { btn.textContent = old; }, 1800);
  }
  $$("[data-copy], [data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var target = btn.getAttribute("data-copy-target");
      if (target && $(target)) text = $(target).textContent.trim().replace(/\s+/g, " ");
      copyText(text || "").then(function () { flash(btn, "Copied ✓"); }, function () { flash(btn, "Press Ctrl+C to copy"); });
    });
  });

  /* ---------- Speaking invitation: builds a ready-to-send email ---------- */
  (function invite() {
    var form = $("#invite-form");
    if (!form) return;
    var to = form.getAttribute("data-to");
    var status = $("#invite-status"), gmail = $("#invite-gmail"), copyBtn = $("#invite-copy");

    function val(name) { var el = form.elements[name]; return el ? (el.value || "").trim() : ""; }

    function compose() {
      var event = val("event") || "my event";
      var lines = [
        "Hi Shivam,",
        "",
        "I'd love to invite you to speak at " + event + ".",
        "",
      ];
      [["Date", "date"], ["Where", "where"], ["Audience", "audience"]].forEach(function (f) {
        if (val(f[1])) lines.push(f[0] + ": " + val(f[1]));
      });
      lines.push("Topic: " + (val("topic") || "Open to your suggestion"));
      if (val("notes")) lines.push("", val("notes"));
      lines.push("", "Best,", val("name"));
      if (val("email")) lines.push(val("email"));
      return { subject: "Speaking invitation: " + event, body: lines.join("\n") };
    }

    function links(m) {
      return {
        mailto: "mailto:" + to + "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.body),
        gmail: "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) +
          "&su=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.body),
      };
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = compose(), l = links(m);
      if (gmail) gmail.href = l.gmail;
      if (status) {
        status.hidden = false;
        status.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      }
      window.location.href = l.mailto;
      var r = form.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.bottom - 60, { count: 16, bits: ["🎤", "✨", "🎉", "📬"] });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        var m = compose();
        copyText("To: " + to + "\nSubject: " + m.subject + "\n\n" + m.body)
          .then(function () { flash(copyBtn, "Copied ✓ Paste it into an email"); },
                function () { flash(copyBtn, "Couldn't copy, sorry"); });
      });
    }
  })();

  /* ---------- Hello, fellow source-viewer ---------- */
  try {
    console.log(
      "%c👋 Hey, curious one.%c\nThis site is open source: https://github.com/shivamtiwari3/personalwebsite\nTry the Konami code on the homepage. ↑ ↑ ↓ ↓ ← → ← → B A",
      "font: 700 16px system-ui; color: #ff5c35;",
      "font: 13px system-ui;"
    );
  } catch (e) { /* ignore */ }
})();
