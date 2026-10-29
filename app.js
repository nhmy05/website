/* Chez My: open/close menus (FLIP: grow + flip in one 520ms motion). See menu-motion-spec.md */
(function () {
  'use strict';
  var main = document.getElementById('hello');
  var stage = document.getElementById('stage');
  var scrim = document.getElementById('scrim');
  var covers = {};
  var menus = {};
  document.querySelectorAll('.cover').forEach(function (c) { covers[c.dataset.menu] = c; });
  document.querySelectorAll('.menu').forEach(function (m) { menus[m.id.replace('menu-', '')] = m; });
  var slugToId = {};
  Object.keys(menus).forEach(function (id) { slugToId[menus[id].dataset.slug] = id; });

  var E = 'cubic-bezier(0.3,0.7,0.2,1)';
  var current = null;
  var busy = false;

  function dur() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520;
  }
  function setHash(slug) {
    try { history.replaceState(null, '', slug ? '#' + slug : location.pathname + location.search); } catch (e) {}
  }
  function startTransform(menu, cover) {
    var m = menu.getBoundingClientRect();
    var c = cover.getBoundingClientRect();
    var dx = (c.left + c.width / 2) - (m.left + m.width / 2);
    var dy = (c.top + c.height / 2) - (m.top + m.height / 2);
    return 'translate(' + dx + 'px,' + dy + 'px) scale(' + (c.width / m.width) + ',' + (c.height / m.height) + ')';
  }
  function dimOthers(id, on) {
    Object.keys(covers).forEach(function (k) {
      covers[k].style.transition = 'opacity 250ms';
      covers[k].style.opacity = on && k !== id ? '0.25' : '1';
    });
  }

  function openMenu(id, instant) {
    if (busy || current || !menus[id]) return;
    var menu = menus[id], cover = covers[id];
    var card = menu.querySelector('.card');
    var front = menu.querySelector('.front');
    var d = instant ? 0 : dur();
    busy = true; current = id;
    document.body.classList.add('locked');
    main.setAttribute('inert', '');
    stage.classList.remove('out');
    stage.classList.add('on');
    menu.classList.add('active');
    menu.querySelector('.scroll').scrollTop = 0;
    setHash(menu.dataset.slug);

    if (d === 0) {
      menu.classList.add('settled');
      cover.style.opacity = '0';
      dimOthers(id, true);
      finishOpen(menu);
      return;
    }
    // front face = clone of the cover face
    front.innerHTML = '';
    front.appendChild(cover.querySelector('.cover-in').cloneNode(true));
    menu.classList.remove('settled', 'flat');
    menu.style.transition = 'none';
    card.style.transition = 'none';
    menu.style.transform = startTransform(menu, cover);
    card.style.transform = 'rotateY(0deg)';
    void menu.offsetWidth; // reflow
    cover.style.transition = 'none';
    cover.style.opacity = '0';
    dimOthers(id, true);
    var t = d + 'ms ' + E;
    menu.style.transition = 'transform ' + t;
    card.style.transition = 'transform ' + t;
    requestAnimationFrame(function () {
      menu.style.transform = 'none';
      card.style.transform = 'rotateY(180deg)';
    });
    setTimeout(function () {
      // flatten the 3D so scrolling and clicks are reliable
      menu.style.transition = ''; card.style.transition = '';
      menu.style.transform = ''; card.style.transform = '';
      menu.classList.add('settled');
      finishOpen(menu);
    }, d + 40);
  }
  function finishOpen(menu) {
    busy = false;
    var btn = menu.querySelector('[data-close]');
    if (btn) btn.focus({ preventScroll: true });
  }

  function closeMenu() {
    if (busy || !current) return;
    var id = current, menu = menus[id], cover = covers[id];
    var d = dur();
    busy = true;
    stage.classList.add('out');
    dimOthers(id, false);
    var finish = function () {
      menu.classList.remove('active', 'settled', 'flat');
      menu.style.transition = ''; menu.style.transform = ''; menu.style.opacity = '';
      stage.classList.remove('on', 'out');
      cover.style.transition = 'none'; cover.style.opacity = '1';
      document.body.classList.remove('locked');
      main.removeAttribute('inert');
      setHash('');
      current = null; busy = false;
      cover.focus({ preventScroll: true });
    };
    if (d === 0) { finish(); return; }
    // shrink back to the cover, no flip
    var target = startTransform(menu, cover);
    menu.style.transition = 'transform ' + d + 'ms ' + E + ', opacity ' + d + 'ms ease-in';
    requestAnimationFrame(function () {
      menu.style.transform = target;
      menu.style.opacity = '0';
      cover.style.transition = 'opacity ' + d + 'ms ease-in'; cover.style.opacity = '1';
    });
    setTimeout(finish, d + 60);
  }

  // ---- events ----
  document.querySelectorAll('.cover').forEach(function (c) {
    c.addEventListener('click', function () { openMenu(c.dataset.menu); });
  });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeMenu); });
  scrim.addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) {
    if (!current) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key === 'Tab') {
      var f = menus[current].querySelectorAll('a[href],button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // pentagon tooltips: tap toggles (touch), hover/focus handled in CSS
  document.querySelectorAll('.dim').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var on = !b.classList.contains('open');
      document.querySelectorAll('.dim.open').forEach(function (o) { o.classList.remove('open'); o.setAttribute('aria-expanded', 'false'); });
      if (on) { b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function () {
    document.querySelectorAll('.dim.open').forEach(function (o) { o.classList.remove('open'); o.setAttribute('aria-expanded', 'false'); });
  });
  document.querySelectorAll('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  // deep links: index.html#quick-bite opens that menu right away
  function fromHash() {
    var slug = location.hash.replace('#', '');
    if (slugToId[slug] && !current) openMenu(slugToId[slug], true);
  }
  window.addEventListener('hashchange', function () {
    var slug = location.hash.replace('#', '');
    if (!slug && current) closeMenu();
    else if (slugToId[slug] && !current) openMenu(slugToId[slug]);
  });
  fromHash();
})();
