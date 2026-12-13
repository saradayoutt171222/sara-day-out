(function () {
  var CSS = ".sd-sound{position:absolute;right:10px;top:10px;z-index:6;display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 10px;border:1px solid rgba(246,242,234,.38);border-radius:999px;background:rgba(41,40,32,.66);color:#F4F0E8;font:500 9px/1 Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:background .18s,border-color .18s}"
    + ".sd-sound:hover{background:rgba(41,40,32,.85)}"
    + ".sd-sound.is-on{background:#A66D4F;border-color:#A66D4F;color:#FBF7F1}"
    + ".sd-sound svg{width:12px;height:12px;display:block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"
    + ".sd-sound .lbl{display:none}"
    + "@media (min-width:560px){.sd-sound .lbl{display:inline}}"
    + ".sd-sound.is-compact{height:26px;padding:0 8px}"
    + ".sd-sound.is-compact .lbl{display:none}";
  var OFF = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>';
  var ON = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/><path d="M19 6a8.5 8.5 0 010 12"/></svg>';

  function start() {
    var root = document.querySelector('.sd-root');
    if (!root) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    var vids = Array.prototype.slice.call(root.querySelectorAll('video'));
    var made = [];
    var ZH = (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
    function paint(v, b) {
      var on = !v.muted;
      var lbl = ZH ? (on ? '\u58f0\u97f3\u5df2\u5f00' : '\u58f0\u97f3') : (on ? 'Sound on' : 'Sound');
      var aria = ZH ? (on ? '\u5173\u95ed\u58f0\u97f3' : '\u6253\u5f00\u58f0\u97f3') : (on ? 'Mute sound' : 'Play with sound');
      b.innerHTML = (on ? ON : OFF) + '<span class="lbl">' + lbl + '</span>';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', aria);
      b.classList.toggle('is-on', on);
    }
    vids.forEach(function (el) {
      el.muted = true;
      el.setAttribute('muted', '');
      el.setAttribute('playsinline', '');
      function kick() { el.muted = true; var p = el.play(); if (p && p.catch) p.catch(function () {}); }
      kick();
      setTimeout(function () { if (el.paused && el.muted) kick(); }, 300);
      setTimeout(function () { if (el.paused && el.muted) kick(); }, 1200);
      if (!el.hasAttribute('data-audio')) return;
      var parent = el.parentElement;
      if (!parent) return;
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sd-sound';
      paint(el, btn);
      function place() {
        btn.style.top = '10px';
        btn.classList.toggle('is-compact', el.clientWidth < 480);
      }
      place();
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (el.muted) {
          made.forEach(function (m) { if (m.v !== el) { m.v.muted = true; paint(m.v, m.b); } });
          el.muted = false;
          el.volume = 1;
          var pp = el.play();
          if (pp && pp.catch) pp.catch(function () { el.muted = true; var pr = el.play(); if (pr && pr.catch) pr.catch(function () {}); paint(el, btn); });
        } else {
          el.muted = true;
        }
        paint(el, btn);
      });
      parent.appendChild(btn);
      made.push({ v: el, b: btn, place: place });
    });
    window.addEventListener('resize', function () { made.forEach(function (m) { m.place(); }); });

    // close the mobile menu after tapping an item
    document.querySelectorAll('.mnav-panel a').forEach(function (a) {
      a.addEventListener('click', function () {
        var cb = document.getElementById('mnav');
        if (cb) cb.checked = false;
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
