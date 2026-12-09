/* KALOBEAUTY page logic. You normally do not need to edit this file.
   Edit data/services.js instead. */
(function () {
  var PROBLEMS = [];
  var ICONS = ['lash', 'refill', 'removal', 'lift', 'tint', 'liftext', 'liftbrow', 'browwax', 'browdye', 'waxdye', 'lipwax', 'chinwax', 'sidewax'];

  // Reads the plain-text content in data/services.js
  function parse(text) {
    var K = { bookUrl: '', showTraining: true, showShop: true, tilePhotos: false, photoSecs: 3, instagram: '', calendarId: '', categories: [], services: [], refillGuide: null, gallery: null, training: null };
    var cat = null, svc = null, opt = null, mode = '', gpic = null, course = null, line;
    var lines = String(text || '').split(/\r?\n/);
    function problem(n, msg) { PROBLEMS.push('Line ' + n + ': ' + msg); }
    // "Photo change" value: a number of seconds (e.g. 3 or 3 seconds), or off.
    function secs(v, n) {
      if (/^(off|no|never|0)\b/i.test(v)) return 0;
      var x = parseFloat(v);
      if (!(x > 0)) { problem(n, 'Photo change should be a number of seconds or off, not "' + v + '". Using 3.'); return 3; }
      return Math.max(1, x);
    }
    lines.forEach(function (raw, i) {
      line = raw.trim();
      if (!line || line.charAt(0) === '#') return;
      var m = line.match(/^([A-Za-z ]+?)\s*:\s*(.*)$/);
      var key = m ? m[1].toLowerCase() : line.toLowerCase();
      var val = m ? m[2].trim() : '';
      if (key === 'gallery') { mode = 'gallery'; cat = svc = opt = null; K.gallery = { title: '', photos: [] }; return; }
      if (key === 'refill guide') { mode = 'refill'; cat = svc = opt = null; K.refillGuide = { title: '', question: '', options: [] }; return; }
      if (key === 'training') { mode = 'training'; cat = svc = opt = null; K.training = { title: '', intro: '', link: '', button: 'Enquire now', photo: '', courses: [] }; return; }
      if (mode === 'gallery') {
        if (key === 'title') K.gallery.title = val;
        else if (key === 'photo') { gpic = { file: val, caption: '' }; K.gallery.photos.push(gpic); }
        else if (key === 'caption' && gpic) gpic.caption = val;
        else problem(i + 1, 'Not understood in the gallery: "' + line + '"');
        return;
      }
      if (mode === 'refill') {
        var g = K.refillGuide;
        if (key === 'title') g.title = val;
        else if (key === 'question') g.question = val;
        else if (key === 'footnote') g.footnote = val;
        else if (key === 'option') { opt = { label: val, service: '', note: '' }; g.options.push(opt); }
        else if (opt && key === 'service') opt.service = val;
        else if (opt && key === 'note') opt.note = val;
        else problem(i + 1, 'Not understood in the refill guide: "' + line + '"');
        return;
      }
      if (mode === 'training') {
        var T = K.training;
        if (key === 'title') T.title = val;
        else if (key === 'intro') T.intro = val;
        else if (key === 'enquiry link') T.link = val;
        else if (key === 'button') T.button = val;
        else if (key === 'photo') T.photo = val;
        else if (key === 'course') { course = { name: val, duration: '', price: '', size: '', includes: [], description: '' }; T.courses.push(course); }
        else if (course && key === 'duration') course.duration = val;
        else if (course && key === 'price') course.price = val;
        else if (course && key === 'class size') course.size = val;
        else if (course && key === 'includes') course.includes = val.split('|').map(function (x) { return x.trim(); }).filter(Boolean);
        else if (course && key === 'description') course.description = val;
        else problem(i + 1, 'Not understood in the training section: "' + line + '"');
        return;
      }
      if (key === 'booking link') K.bookUrl = val;
      else if (key === 'instagram link') K.instagram = val;
      else if (key === 'show shop') K.showShop = ['no', 'off', 'false', 'hide'].indexOf(val.toLowerCase()) < 0;
      else if (key === 'tile pictures') K.tilePhotos = /photo/i.test(val);
      else if (key === 'photo change' && !svc) K.photoSecs = secs(val, i + 1);
      else if (key === 'show training') K.showTraining = ['no', 'off', 'false', 'hide'].indexOf(val.toLowerCase()) < 0;
      else if (key === 'calendar number') K.calendarId = val;
      else if (key === 'category') { cat = { id: 'c' + K.categories.length, label: val, note: '' }; K.categories.push(cat); svc = null; }
      else if (key === 'service') {
        if (!cat) { problem(i + 1, 'Service "' + val + '" is not under a CATEGORY: line.'); svc = null; return; }
        svc = { id: 's' + K.services.length, category: cat.id, short: val, name: val, time: '', price: '', appointmentId: '', image: '', images: [], photoSecs: null, icon: 'lash', tag: '', description: '' };
        K.services.push(svc);
      }
      else if (key === 'note' && cat && !svc) cat.note = val;
      else if (svc && key === 'full name') svc.name = val;
      else if (svc && key === 'price') svc.price = val;
      else if (svc && key === 'time') svc.time = val;
      else if (svc && key === 'booking number') svc.appointmentId = val.replace(/\D/g, '');
      else if (svc && key === 'photo') { svc.images.push(val); svc.image = svc.images[0]; }
      else if (svc && key === 'photo change') svc.photoSecs = secs(val, i + 1);
      else if (svc && key === 'icon') { svc.icon = val.toLowerCase(); if (ICONS.indexOf(svc.icon) < 0) { problem(i + 1, 'Unknown icon "' + val + '". Using lash.'); svc.icon = 'lash'; } }
      else if (svc && key === 'badge') svc.tag = val;
      else if (svc && key === 'description') svc.description = val;
      else problem(i + 1, 'Not understood: "' + line + '"');
    });
    K.services.forEach(function (s) {
      ['price', 'time', 'appointmentId'].forEach(function (f) { if (!s[f]) PROBLEMS.push('"' + s.short + '" is missing ' + (f === 'appointmentId' ? 'Booking number' : f.charAt(0).toUpperCase() + f.slice(1)) + '.'); });
    });
    if (!K.bookUrl) PROBLEMS.push('Booking link is missing.');
    if (K.refillGuide) K.refillGuide.options = K.refillGuide.options.filter(function (o) {
      var ok = K.services.some(function (s) { return s.short.toLowerCase() === o.service.toLowerCase(); });
      if (!ok) PROBLEMS.push('Refill option "' + o.label + '" uses Service "' + o.service + '" which is not a SERVICE name.');
      return ok;
    });
    if (K.refillGuide && !K.refillGuide.options.length) K.refillGuide = null;
    if (K.gallery && !K.gallery.photos.length) K.gallery = null;
    if (K.training && !K.training.courses.length) K.training = null;
    return K;
  }

  var K = parse(window.KALO_CONTENT);
  var BOOK = K.bookUrl;
  var A = function (id) { return BOOK + '/appointment/' + id + '/calendar/' + K.calendarId; };
  var byId = {};
  K.services.forEach(function (s) { byId[s.id] = s; });
  if (K.refillGuide) K.refillGuide.options.forEach(function (o) {
    o.service = K.services.filter(function (s) { return s.short.toLowerCase() === o.service.toLowerCase(); })[0].id;
  });

  // Show any mistakes in the content file as a visible notice (only you will notice it)
  if (PROBLEMS.length) {
    console.warn('KALOBEAUTY content problems:\n' + PROBLEMS.join('\n'));
    var box = document.createElement('div');
    box.setAttribute('style', 'background:#fff3cd;color:#4a3300;border-bottom:2px solid #e0a800;padding:12px 16px;font:15px/1.4 sans-serif');
    box.innerHTML = '<strong>Content file needs attention (data/services.js):</strong><ul style="margin:6px 0 0 18px;padding:0">' + PROBLEMS.map(function (p) { return '<li>' + p.replace(/[&<>]/g, '') + '</li>'; }).join('') + '</ul>';
    document.body.insertBefore(box, document.body.firstChild);
  }

  // Instagram icon in the footer: uses the link from data/services.js (hidden if blank)
  var ig = document.getElementById('ig-link');
  if (ig) { if (K.instagram) ig.href = K.instagram; else ig.style.display = 'none'; }


  // Briefly highlights the area a navigation button takes you to.
  // Uses the browser's animation API directly, so it does not depend on the stylesheet.
  function flash(nodes) {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    Array.prototype.forEach.call(nodes, function (n) {
      if (!n) return;
      if (n._kbA) n._kbA.cancel();
      var ring = function (a, b) { return 'inset 0 0 0 0 transparent, 0 0 0 ' + a + 'px rgba(0,0,0,' + b + '), 0 0 ' + (a * 5) + 'px ' + a + 'px rgba(0,0,0,' + (b / 2) + ')'; };
      var frames = calm
        ? [{ outline: '3px solid #000000', outlineOffset: '3px' }, { outline: '3px solid #000000', outlineOffset: '3px' }]
        : [{ boxShadow: ring(0, 0) }, { boxShadow: ring(6, 0.65), offset: 0.2 }, { boxShadow: ring(6, 0.5), offset: 0.7 }, { boxShadow: ring(0, 0) }];
      if (n.animate) n._kbA = n.animate(frames, { duration: 1800, delay: 150, easing: 'ease-out' });
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.menu-link[href]'), function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href');
      var t = id === '#services' ? document.querySelectorAll('.panels .panel') : id === '#refill' ? document.querySelectorAll('.refill-box') : id === '#training' ? document.querySelectorAll('.t-card') : [];
      flash(t);
    });
  });
  var navG = document.getElementById('gallery-nav');
  if (navG) navG.addEventListener('click', function () { flash([document.getElementById('g-drawer')]); });

  // Make the header and footer Book buttons use the booking link
  Array.prototype.forEach.call(document.querySelectorAll('[data-book]'), function (a) { a.href = BOOK; });

  // Line drawings for services without a photo
  var INK = '#000000', ROSE = '#8A8A8A', LIGHT = '#FDFCF8';
  function lashD(pick, dy, scale, cm) {
    var d = '', i = 0;
    for (var a = 198; a <= 342; a += 6, i++) {
      if (!pick(i)) continue;
      var r = a * Math.PI / 180;
      var bx = 300 + 250 * Math.cos(r), by = 290 + dy + 100 * Math.sin(r);
      var nx = Math.cos(r) / 250, ny = Math.sin(r) / 100, m = Math.hypot(nx, ny);
      nx /= m; ny /= m;
      var t = (a - 198) / 144;
      var L = (44 + 50 * Math.sin(Math.PI * t) + 20 * t) * scale;
      var curl = (t - 0.5) * 26 * scale * cm;
      var tx = bx + nx * L + curl * 0.6, ty = by + ny * L;
      var cx = bx + nx * L * 0.55 - ny * curl * 0.4, cy = by + ny * L * 0.55 + nx * curl * 0.4;
      d += 'M' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' ';
    }
    return d;
  }
  function disc(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + ' a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0 a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0 Z'; }
  var LID = { d: 'M50 290 A250 100 0 0 1 550 290', s: INK, w: 2.4 };
  var LOW = { d: 'M50 290 A250 70 0 0 0 550 290', s: ROSE, w: 1.6 };
  var BROW = { d: 'M92 96 Q300 6 508 74', s: INK, w: 12 };
  var BADGE = { d: disc(520, 80, 40), s: 'none', w: 0, f: ROSE };
  function sign(d) { return { d: d, s: LIGHT, w: 6 }; }
  var DROP = { d: 'M520 40 C508 64 490 80 490 100 A30 30 0 0 0 550 100 C550 80 532 64 520 40 Z', s: 'none', w: 0, f: ROSE };
  var ART = {
    lash: [BROW, { d: lashD(function () { return true; }, 0, 1, 1), s: INK, w: 2.4 }, LID, LOW],
    refill: [{ d: lashD(function (i) { return i % 3 !== 1; }, 0, 1, 1), s: INK, w: 2.4 }, { d: lashD(function (i) { return i % 3 === 1; }, 0, 1, 1), s: ROSE, w: 4.2 }, LID, LOW, BADGE, sign('M520 62 V98 M502 80 H538')],
    removal: [{ d: lashD(function (i) { return i % 2 === 0; }, -64, 1, 1), s: ROSE, w: 2.6, da: [9, 9] }, { d: lashD(function () { return true; }, 0, 0.42, 1), s: INK, w: 2.4 }, LID, LOW, BADGE, sign('M502 80 H538')],
    tint: [{ d: lashD(function () { return true; }, 0, 1, 1), s: INK, w: 5 }, LID, LOW, { d: 'M520 40 C508 64 490 80 490 100 A30 30 0 0 0 550 100 C550 80 532 64 520 40 Z', s: 'none', w: 0, f: ROSE }],
    liftext: [{ d: lashD(function (i) { return i % 4 !== 2; }, 0, 1, 2.4), s: INK, w: 2.4 }, { d: lashD(function (i) { return i % 4 === 2; }, 0, 1.35, 2.4), s: ROSE, w: 3.6 }, LID, LOW, BADGE, sign('M520 98 V62 M504 78 L520 62 L536 78')],
    liftbrow: [BROW, { d: lashD(function () { return true; }, 0, 1, 2.4), s: INK, w: 2.4 }, LID, LOW],
    lift: [{ d: lashD(function () { return true; }, 0, 1, 2.4), s: INK, w: 2.4 }, LID, LOW, DROP],
    browdye: [{ d: 'M100 230 Q290 80 500 170', s: INK, w: 22 }, { d: 'M100 250 Q290 100 500 190', s: ROSE, w: 6 }, { d: 'M480 214 C468 238 450 254 450 274 A30 30 0 0 0 510 274 C510 254 492 238 480 214 Z', s: 'none', w: 0, f: ROSE }],
    waxdye: [{ d: 'M100 230 Q290 80 500 170', s: INK, w: 22 }, { d: 'M170 262 l-8 24 M235 236 l-6 26 M305 214 l-4 26', s: ROSE, w: 4, da: [7, 8] }, { d: 'M480 214 C468 238 450 254 450 274 A30 30 0 0 0 510 274 C510 254 492 238 480 214 Z', s: 'none', w: 0, f: ROSE }],
    browwax: [{ d: 'M100 230 Q290 80 500 170', s: INK, w: 22 }, { d: 'M170 262 l-8 24 M235 236 l-6 26 M305 214 l-4 26', s: ROSE, w: 4, da: [7, 8] }, { d: 'M390 318 L500 258', s: ROSE, w: 30 }],
    lipwax: [{ d: 'M170 210 Q235 160 300 192 Q365 160 430 210 Q300 226 170 210 Z', s: INK, w: 4 }, { d: 'M170 210 Q300 320 430 210', s: INK, w: 4 }, { d: 'M235 120 l0 26 M270 108 l0 30 M300 104 l0 32 M330 108 l0 30 M365 120 l0 26', s: ROSE, w: 5 }],
    chinwax: [{ d: 'M120 110 Q120 330 300 348 Q480 330 480 110', s: INK, w: 4 }, { d: 'M240 280 l0 -26 M270 292 l0 -30 M300 296 l0 -32 M330 292 l0 -30 M360 280 l0 -26', s: ROSE, w: 5 }],
    sidewax: [{ d: 'M370 60 Q300 190 370 330', s: INK, w: 4 }, { d: 'M296 120 H336 M290 165 H330 M290 210 H334 M300 255 H344', s: ROSE, w: 6 }]
  };
  function artSvg(icon, k, cap) {
    var out = '<svg viewBox="0 0 600 380" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">';
    (ART[icon]||ART['lash']).forEach(function (p) {
      var w = Math.min(p.w * k, cap);
      out += '<path d="' + p.d + '" stroke="' + p.s + '" stroke-width="' + w + '" fill="' + (p.f || 'none') + '"' + (p.da ? ' stroke-dasharray="' + (p.da[0] * k) + ' ' + (p.da[1] * k) + '"' : '') + '/>';
    });
    return out + '</svg>';
  }


  var el = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CHECK = '<span class="check"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';

  var first = function (cat) { return K.services.filter(function (s) { return s.category === cat; })[0]; };
  var state = { cat: K.categories[0].id, sel: null, refill: 0 };
  state.sel = (first(state.cat) || {}).id;

  window.KALO_ART = artSvg;

  function gridHTML(items, cur) {
    return items.map(function (s) {
      var on = cur && s.id === cur.id;
      return '<button class="tile" type="button" data-k="svc-' + esc(s.id) + '" data-svc="' + esc(s.id) + '" aria-pressed="' + on + '"><span class="thumb">' + artSvg(s.icon, 4, 36) + s.images.map(function (f, i) { return '<img class="ph' + (i ? '' : ' on') + '" src="images/' + esc(f) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">'; }).join('') + '<span class="price-chip">' + esc(s.price) + '</span>' + (on ? CHECK : '') + '</span><span class="nm">' + esc(s.short || s.name) + '</span></button>';
    }).join('');
  }

  // Every category in one scrolling list, each with a small heading.
  function allGridHTML(cur) {
    return K.categories.map(function (c) {
      var items = K.services.filter(function (s) { return s.category === c.id; });
      if (!items.length) return '';
      return '<p class="grid-cat" data-sec="' + esc(c.id) + '">' + esc(c.label) + '</p>' + gridHTML(items, cur);
    }).join('') + '<div class="grid-end" aria-hidden="true" style="height:' + gridEndH + 'px"></div>';
  }
  var gridEndH = 0;

  // Highlight a category tab, slide it into view in the tab row, and show that category's note.
  function markCat(id) {
    state.cat = id;
    var tabs = el('tabs'), on = null;
    Array.prototype.forEach.call(tabs.children, function (t) {
      var yes = t.getAttribute('data-cat') === id;
      t.setAttribute('aria-pressed', yes); if (yes) on = t;
    });
    slideIntoView(tabs, on);
    var cat = K.categories.filter(function (c) { return c.id === id; })[0];
    // Keep the note line's space whenever any category has a note, so the panel doesn't change height.
    var noteText = (cat && cat.note) || '';
    el('note').textContent = noteText || '\u00a0';
    el('note').hidden = !K.categories.some(function (c) { return c.note; });
    el('note').style.visibility = noteText ? '' : 'hidden';
    tabsHint();
  }

  // While scrolling the tiles, switch the highlighted category to the section at the top.
  var spyPaused = false, spyTimer;
  function spy() {
    gridHint();
    if (spyPaused) return;
    var grid = el('grid'), heads = grid.querySelectorAll('.grid-cat'), id = null;
    if (!heads.length) return;
    var line = grid.scrollTop + 40;
    Array.prototype.forEach.call(heads, function (h) { if (h.offsetTop <= line) id = h.getAttribute('data-sec'); });
    if (!id) id = heads[0].getAttribute('data-sec');
    if (id !== state.cat) markCat(id);
  }

  // Scroll the tiles so a category's heading sits at the top.
  function scrollToCat(id) {
    var grid = el('grid'), h = grid.querySelector('.grid-cat[data-sec="' + id + '"]');
    if (!h) return;
    spyPaused = true; clearTimeout(spyTimer);
    grid.scrollTo({ top: Math.max(0, h.offsetTop - (parseFloat(getComputedStyle(grid).paddingTop) || 0)), behavior: 'smooth' });
    spyTimer = setTimeout(function () { spyPaused = false; gridHint(); }, 700);
  }

  // Sliding tab rows (booking categories and refill options): bring a tab into view sideways.
  function slideIntoView(row, tab) {
    if (!row || !tab) return;
    var l = tab.offsetLeft - row.offsetLeft, r = l + tab.offsetWidth;
    if (l < row.scrollLeft || r > row.scrollLeft + row.clientWidth) row.scrollTo({ left: Math.max(0, l - 24), behavior: 'smooth' });
  }
  // Fade the edge of a tab row that has more tabs hidden off to that side.
  function rowHint(row) {
    if (!row) return;
    row.classList.toggle('more-r', row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
    row.classList.toggle('more-l', row.scrollLeft > 2);
  }
  function tabsHint() { rowHint(el('tabs')); rowHint(el('refill-opts')); }

  // ---------- Preview photos: cycle through a service's photos ----------
  // Speed comes from "Photo change" on the service, or else from SETTINGS (3 seconds if not set).
  function photoSecs(s) { return s && s.photoSecs != null ? s.photoSecs : K.photoSecs; }
  function showSlide(nodes, i) {
    Array.prototype.forEach.call(nodes, function (n, k) { n.classList.toggle('on', k === i % nodes.length); });
  }
  var selTimer = null;
  function cycleSelected(cur) {
    clearInterval(selTimer); selTimer = null;
    var secs = photoSecs(cur);
    if (!cur || cur.images.length < 2 || !secs) return;
    var i = 0;
    selTimer = setInterval(function () {
      i++;
      showSlide(el('stage').querySelectorAll('.photo img.slide'), i);
      var t = el('grid').querySelector('.tile[aria-pressed="true"]');
      if (t) showSlide(t.querySelectorAll('img.ph'), i);
    }, secs * 1000);
  }
  var hoverTile = null, hoverTimer = null;
  function stopHover() {
    clearInterval(hoverTimer); hoverTimer = null;
    if (hoverTile && hoverTile.getAttribute('aria-pressed') !== 'true') showSlide(hoverTile.querySelectorAll('img.ph'), 0);
    hoverTile = null;
  }
  el('grid').addEventListener('mouseover', function (e) {
    var t = e.target.closest('.tile');
    if (t === hoverTile) return;
    stopHover();
    if (!t || t.getAttribute('aria-pressed') === 'true') return;
    var s = byId[t.getAttribute('data-svc')], secs = photoSecs(s);
    if (!s || s.images.length < 2 || !secs) return;
    hoverTile = t; var i = 0;
    hoverTimer = setInterval(function () { i++; showSlide(t.querySelectorAll('img.ph'), i); }, secs * 1000);
  });
  el('grid').addEventListener('mouseleave', stopHover);

  function stageHTML(cur) {
    return cur ?
      '<div class="photo">' + (cur.images.length ? cur.images.map(function (f, i) {
        return '<img class="slide' + (i ? '' : ' on') + '" src="images/' + esc(f) + '" alt="' + (i ? '' : esc(cur.name)) + '"' + (i ? ' loading="lazy"' : '') + ' decoding="async" onerror="this.remove()">';
      }).join('') : artSvg(cur.icon, 1, 999)) + (cur.tag ? '<span class="tag">' + esc(cur.tag) + '</span>' : '') + '</div>' +
      '<div class="title-row"><h2>' + esc(cur.name) + '</h2><span class="big-price">' + esc(cur.price) + ' <small>/ ' + esc(cur.time) + '</small></span></div>' +
      '<p class="desc">' + esc(cur.description) + '</p>' +
      '<a class="btn big" href="' + A(cur.appointmentId) + '" target="_blank" rel="noopener">Book this service' + ARROW + '</a>'
      : '<p class="desc">No services in this category yet.</p>';
  }

  // Keep the booking panels the same size whichever category or service is picked.
  // The service panel reserves the height of its tallest service. The tile grid has a fixed
  // height and scrolls when a category has more tiles than fit: beside the service panel it
  // fills the space next to it; when the panels stack (phones) it shows two rows.
  function lockSizes() {
    var grid = el('grid'), stage = el('stage');
    if (!grid || !stage || !grid.offsetWidth) return;
    grid.style.height = ''; stage.style.minHeight = '';
    function probe(src, cls) {
      var c = document.createElement('div');
      c.className = cls; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;width:' + getComputedStyle(src).width;
      document.body.appendChild(c); return c;
    }
    var st = probe(stage, 'panel stage'), maxS = 0;
    K.services.forEach(function (s) {
      st.innerHTML = stageHTML(s);
      maxS = Math.max(maxS, parseFloat(getComputedStyle(st).height) || 0);
    });
    st.remove();
    if (maxS) stage.style.minHeight = Math.ceil(maxS) + 'px';

    var g = probe(grid, 'grid'), rowH = 0;
    g.innerHTML = gridHTML(K.services, null);
    Array.prototype.forEach.call(g.children, function (t) { rowH = Math.max(rowH, t.offsetHeight); });
    var cs = getComputedStyle(g), gap = parseFloat(cs.rowGap) || 0, pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    g.remove();
    var side = Math.abs(stage.getBoundingClientRect().top - grid.closest('.panel').getBoundingClientRect().top) < 4;
    grid.classList.toggle('fill', side);
    var box = el('booking-box'); if (box) box.classList.toggle('stacked', !side);
    var rb = el('refill-box'), rc = el('refill-card');
    if (rb && rc && rb.firstElementChild) rb.classList.toggle('stacked', Math.abs(rc.getBoundingClientRect().top - rb.firstElementChild.getBoundingClientRect().top) > 4);
    grid.style.minHeight = rowH ? Math.ceil(rowH * (side ? 1 : 2) + gap * (side ? 0 : 1) + pad) + 'px' : '';
    if (!side && rowH) grid.style.height = grid.style.minHeight;
    // Room after the last category so its heading can reach the top of the tile area.
    var end = grid.querySelector('.grid-end'), heads = grid.querySelectorAll('.grid-cat');
    if (end && heads.length) {
      end.style.height = '0px';
      var lastTop = heads[heads.length - 1].offsetTop - (parseFloat(getComputedStyle(grid).paddingTop) || 0);
      gridEndH = Math.max(0, lastTop + grid.clientHeight - grid.scrollHeight);
      end.style.height = gridEndH + 'px';
    }
    gridHint(); tabsHint();
  }

  // Fade the bottom edge of the tiles while there are more below, so it reads as scrollable.
  function gridHint() {
    var grid = el('grid'); if (!grid) return;
    grid.classList.toggle('more', grid.scrollTop + grid.clientHeight < grid.scrollHeight - 2);
  }

  function render() {
    var active = document.activeElement && document.activeElement.getAttribute('data-k');
    var cur = byId[state.sel] || first(state.cat);
    if (cur) state.sel = cur.id;

    var tabs = el('tabs');
    if (tabs.children.length !== K.categories.length) {
      tabs.innerHTML = K.categories.map(function (c) {
        var n = K.services.filter(function (s) { return s.category === c.id; }).length;
        return '<button class="tab" type="button" data-k="cat-' + esc(c.id) + '" data-cat="' + esc(c.id) + '" aria-pressed="false"><span>' + esc(c.label) + '</span><span class="count">' + n + '</span></button>';
      }).join('');
    }

    var grid = el('grid'), top = grid.scrollTop;
    grid.innerHTML = allGridHTML(cur);
    grid.scrollTop = top;
    grid.classList.toggle('tile-photos', !!K.tilePhotos);
    markCat(state.cat);

    el('stage').innerHTML = stageHTML(cur);
    cycleSelected(cur);

    var g = K.refillGuide;
    if (g) {
      el('refill-title').textContent = g.title; el('refill-q').textContent = g.question;
      el('refill-note').textContent = g.footnote || ''; el('refill-note').hidden = !g.footnote;
      var ro = g.options[state.refill] || g.options[0];
      var rs = byId[ro.service];
      var opts = el('refill-opts');
      if (opts.children.length !== g.options.length) {
        opts.innerHTML = g.options.map(function (o, i) {
          return '<button class="tab" type="button" data-k="ref-' + i + '" data-refill="' + i + '" aria-pressed="false">' + esc(o.label) + '</button>';
        }).join('');
      }
      Array.prototype.forEach.call(opts.children, function (t, i) { t.setAttribute('aria-pressed', g.options[i] === ro); });
      slideIntoView(opts, opts.children[g.options.indexOf(ro)]);
      rowHint(opts);
      el('refill-card').innerHTML =
        '<div><h3>' + esc(rs.name) + '</h3><p style="margin:6px 0 0">' + esc(ro.note) + '</p></div>' +
        '<span class="big-price">' + esc(rs.price) + ' <small>/ ' + esc(rs.time) + '</small></span>' +
        '<a class="btn big" href="' + A(rs.appointmentId) + '" target="_blank" rel="noopener">Book this refill' + ARROW + '</a>';
    }

    if (active) {
      var again = document.querySelector('[data-k="' + active + '"]');
      if (again) again.focus();
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat],[data-svc],[data-refill]');
    if (!b) return;
    if (b.hasAttribute('data-cat')) {
      state.cat = b.getAttribute('data-cat');
      var f = first(state.cat); state.sel = f && f.id;
      render();
      scrollToCat(state.cat);
    } else if (b.hasAttribute('data-svc')) {
      state.sel = b.getAttribute('data-svc');
      spyPaused = true; render(); spyPaused = false;
    } else {
      state.refill = +b.getAttribute('data-refill');
      render();
    }
    gridHint();
  });

  if (!K.refillGuide) { var rf = el('refill'); if (rf) rf.style.display = 'none'; var rn = el('refill-nav'); if (rn) rn.style.display = 'none'; }
  // ---------- Gallery (slide-out drawer) ----------
  (function () {
    var G = K.gallery;
    var handle = el('g-handle'), navBtn = el('gallery-nav'), drawer = el('g-drawer'), scrim = el('g-scrim'), grid = el('g-strip');
    if (!G) {
      [handle, navBtn, drawer, scrim].forEach(function (n) { if (n) n.style.display = 'none'; });
      return;
    }
    var lb = el('lb'), lbImg = el('lb-img'), lbCap = el('lb-cap');
    var photos = G.photos.slice();
    var cur = 0, opener = null, isOpen = false;

    grid.innerHTML = photos.map(function (p, i) {
      return '<button class="g-item" type="button" data-g="' + i + '" aria-label="Open photo ' + (i + 1) + ' of ' + photos.length + (p.caption ? ': ' + esc(p.caption) : '') + '"><img src="images/gallery/' + esc(p.file) + '" alt="' + esc(p.caption || 'KALOBEAUTY client work') + '" loading="lazy" decoding="async">' + (p.caption ? '<span class="g-cap">' + esc(p.caption) + '</span>' : '') + '</button>';
    }).join('');
    Array.prototype.forEach.call(grid.querySelectorAll('img'), function (img) {
      img.addEventListener('error', function () { var b = img.closest('.g-item'); if (b) b.style.display = 'none'; });
    });

    var from = null;
    function openDrawer(src) {
      from = src || handle; isOpen = true;
      drawer.classList.add('open'); scrim.classList.add('open'); handle.classList.add('hide');
      drawer.setAttribute('aria-hidden', 'false'); handle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('drawer-open');
      setTimeout(function () { el('g-close').focus(); }, 60);
    }
    function closeDrawer() {
      isOpen = false;
      drawer.classList.remove('open'); scrim.classList.remove('open'); handle.classList.remove('hide');
      drawer.setAttribute('aria-hidden', 'true'); handle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('drawer-open');
      if (from) from.focus();
    }
    handle.addEventListener('click', function () { openDrawer(handle); });
    if (navBtn) navBtn.addEventListener('click', function () { openDrawer(navBtn); });
    el('g-close').addEventListener('click', closeDrawer);
    scrim.addEventListener('click', closeDrawer);

    // Pull the tab across on touch screens, or swipe the drawer back to close it
    var tx = null;
    handle.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    handle.addEventListener('touchmove', function (e) {
      if (tx !== null && tx - e.touches[0].clientX > 30) { tx = null; openDrawer(handle); }
    }, { passive: true });
    handle.addEventListener('touchend', function () { tx = null; });
    var dx = null;
    drawer.addEventListener('touchstart', function (e) { dx = e.touches[0].clientX; }, { passive: true });
    drawer.addEventListener('touchend', function (e) {
      if (dx === null) return;
      var d = e.changedTouches[0].clientX - dx; dx = null;
      if (d > 70) closeDrawer();
    });

    // Full-screen viewer (loops)
    function show(i) {
      cur = (i + photos.length) % photos.length;
      var p = photos[cur];
      lbImg.src = 'images/gallery/' + p.file;
      lbImg.alt = p.caption || 'KALOBEAUTY client work';
      lbCap.textContent = p.caption || '';
    }
    function openLb(i, b) { opener = b; show(i); lb.hidden = false; el('lb-close').focus(); }
    function closeLb() { lb.hidden = true; if (opener) opener.focus(); }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g]'); if (b) openLb(+b.getAttribute('data-g'), b);
    });
    el('lb-close').addEventListener('click', closeLb);
    el('lb-prev').addEventListener('click', function () { show(cur - 1); });
    el('lb-next').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.hidden) {
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowLeft') show(cur - 1);
        else if (e.key === 'ArrowRight') show(cur + 1);
        else if (e.key === 'Tab') {
          var f = [el('lb-close'), el('lb-prev'), el('lb-next')], i = f.indexOf(document.activeElement);
          e.preventDefault(); f[(i + (e.shiftKey ? 2 : 1)) % 3].focus();
        }
      } else if (isOpen) {
        if (e.key === 'Escape') closeDrawer();
        else if (e.key === 'Tab') {
          var items = Array.prototype.slice.call(drawer.querySelectorAll('button')).filter(function (b) { return b.style.display !== 'none'; });
          var k = items.indexOf(document.activeElement);
          if (e.shiftKey && k <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
          else if (!e.shiftKey && k === items.length - 1) { e.preventDefault(); items[0].focus(); }
        }
      }
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var d = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1));
    });
  })();

  var shopNav = el('shop-nav'); if (shopNav && !K.showShop) shopNav.style.display = 'none';
  var shopCta = el('shop-cta'); if (shopCta && !K.showShop) shopCta.style.display = 'none';

  // ---------- Collapsing menu ----------
  (function () {
    var btn = el('menu-btn'), panel = el('menu-panel');
    if (!btn || !panel) return;
    function setOpen(o, back) {
      panel.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      if (!o && back) btn.focus();
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var o = !panel.classList.contains('open');
      setOpen(o);
      if (o) { var f = panel.querySelector('.menu-link:not([style*="display: none"])'); if (f) f.focus(); }
    });
    panel.addEventListener('click', function (e) { if (e.target.closest('.menu-link')) setOpen(false); });
    document.addEventListener('click', function (e) { if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false, true); });
  })();

  // ---------- Training & education ----------
  (function () {
    var T = K.training, sec = el('training'), nav = el('training-nav');
    if (!T || !K.showTraining) { if (sec) sec.style.display = 'none'; if (nav) nav.style.display = 'none'; return; }
    var idx = 0;
    var TICK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    el('t-title').textContent = T.title;
    el('t-intro').textContent = T.intro;
    if (T.photo) { var im = el('t-img'); im.src = 'images/gallery/' + T.photo; im.onerror = function () { im.parentNode.style.display = 'none'; }; }
    else el('t-photo').style.display = 'none';
    function draw() {
      el('t-tabs').innerHTML = T.courses.map(function (c, i) {
        return '<button class="tab" type="button" data-t="' + i + '" aria-pressed="' + (i === idx) + '">' + esc(c.name) + '</button>';
      }).join('');
      var c = T.courses[idx];
      var meta = [['Duration', c.duration], ['Class size', c.size], ['Tuition', c.price]].filter(function (m) { return m[1]; });
      el('t-detail').innerHTML =
        (c.description ? '<p class="t-desc">' + esc(c.description) + '</p>' : '') +
        (meta.length ? '<dl class="t-meta">' + meta.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        (c.includes.length ? '<ul class="t-inc">' + c.includes.map(function (x) { return '<li>' + TICK + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' : '') +
        (T.link ? '<a class="btn t-btn" href="' + esc(T.link) + '" target="_blank" rel="noopener">' + esc(T.button) + ARROW + '</a>' : '');
    }
    el('t-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      idx = +b.getAttribute('data-t'); draw();
      var again = el('t-tabs').querySelector('[data-t="' + idx + '"]'); if (again) again.focus();
    });
    draw();
  })();

  render();
  lockSizes();
  var lockTimer;
  window.addEventListener('resize', function () { clearTimeout(lockTimer); lockTimer = setTimeout(lockSizes, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lockSizes);
  window.addEventListener('load', lockSizes);
  el('grid').addEventListener('scroll', spy, { passive: true });
  el('tabs').addEventListener('scroll', tabsHint, { passive: true });
  if (el('refill-opts')) el('refill-opts').addEventListener('scroll', tabsHint, { passive: true });
})();
