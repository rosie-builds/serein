/* Shared storefront views. Each store styles these classes with its own design system. */
(function () {
  'use strict';
  var A = window.APP, cfg = A.cfg, S = A.SVG;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function L(k) { return A.L(k); }
  function t(o) { return A.t(o); }
  function money(n) { return A.money(n); }

  function navLinks() {
    return [
      { href: '/shop', label: L('shop') },
      { href: '/collections', label: L('collections') },
      { href: '/journal', label: L('journal') },
      { href: '/about', label: L('about') },
      { href: '/contact', label: L('contact') }
    ];
  }

  function nav(route) {
    var links = navLinks().map(function (l) {
      var on = route.path.indexOf(l.href.slice(1)) === 0 ? ' is-on' : '';
      return '<a class="nav-link' + on + '" data-go="' + l.href + '">' + esc(l.label) + '</a>';
    }).join('');
    return '' +
      '<header class="nav" data-nav>' +
        '<div class="nav-inner wrap">' +
          '<button class="icon-btn nav-burger" data-menu aria-label="' + L('menu') + '">' + S.menu + '</button>' +
          '<a class="brand" data-go="/"><span class="brand-mark">' + esc(cfg.brand) + '</span></a>' +
          '<nav class="nav-links">' + links + '</nav>' +
          '<div class="nav-actions">' +
            '<button class="icon-btn" data-open="search" aria-label="' + L('search') + '">' + S.search + '</button>' +
            '<button class="icon-btn" data-theme-toggle aria-label="' + L('theme') + '">' + S.moon + '</button>' +
            '<button class="icon-btn" data-lang-toggle aria-label="' + L('language') + '">AR</button>' +
            '<a class="icon-btn" data-go="/wishlist" aria-label="' + L('wishlist') + '">' + S.heart + '<i class="count" data-count="wish">0</i></a>' +
            '<button class="icon-btn" data-open="cart" aria-label="' + L('cart') + '">' + S.cart + '<i class="count" data-count="cart">0</i></button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="mobile-menu" data-mobile-menu><div class="mobile-menu-inner">' + links +
        '<div class="menu-tools"><button class="menu-tool" data-theme-toggle aria-label="' + L('theme') + '">' + S.moon + '</button>' +
        '<button class="menu-tool" data-lang-toggle aria-label="' + L('language') + '">AR</button></div></div></div>';
  }

  function footer() {
    var cats = (cfg.categories || []).slice(0, 5).map(function (c) {
      return '<a data-go="/shop/' + c.id + '">' + esc(t(c.name)) + '</a>';
    }).join('');
    return '<footer class="footer">' +
      '<div class="wrap footer-grid">' +
        '<div class="footer-brand"><div class="brand-mark">' + esc(cfg.brand) + '</div>' +
          '<p class="footer-note">' + esc(t(cfg.footerNote)) + '</p>' +
          '<p class="footer-small">' + esc(t(cfg.fictionNote)) + '</p></div>' +
        '<div class="footer-col"><h4>' + L('shop') + '</h4>' + cats + '<a data-go="/shop">' + L('allProducts') + '</a></div>' +
        '<div class="footer-col"><h4>' + L('support') + '</h4>' +
          '<a data-go="/about">' + L('about') + '</a><a data-go="/contact">' + L('contact') + '</a>' +
          '<a data-go="/account">' + L('myOrders') + '</a><a data-go="/journal">' + L('journal') + '</a>' +
          '<a data-go="/credits">' + (A.state.lang === 'ar' ? 'حقوق الصور' : 'Photo credits') + '</a></div>' +
        '<div class="footer-col footer-list"><h4>' + L('newsletter') + '</h4>' +
          '<p class="footer-small">' + L('newsletterNote') + '</p>' +
          '<form class="news" data-news><input class="input" type="email" placeholder="' + L('email') + '" aria-label="' + L('email') + '"><button class="btn btn-sm" type="submit">' + L('subscribe') + '</button></form>' +
        '</div>' +
      '</div>' +
      '<div class="wrap footer-base"><span>' + esc(cfg.copyright) + '</span><span class="footer-langs">' +
        '<button class="link" data-lang-toggle>' + (A.state.lang === 'en' ? 'العربية' : 'English') + '</button></span></div>' +
    '</footer>';
  }

  function card(p, opts) {
    opts = opts || {};
    var cat = (cfg.categories || []).filter(function (c) { return c.id === p.cat; })[0];
    var badge = p.badge ? '<span class="card-badge">' + esc(t(p.badge)) + '</span>' : (p.was ? '<span class="card-badge">' + L('discount') + '</span>' : '');
    var sold = !A.available(p);
    var price = '<span class="price">' + money(p.price) + '</span>' + (p.was ? '<s class="was">' + money(p.was) + '</s>' : '');
    return '<article class="card rv' + (sold ? ' is-sold' : '') + '" data-pid="' + p.id + '">' +
      '<a class="card-media" data-go="/p/' + A.slugOf(p) + '" aria-label="' + esc(t(p.name)) + '">' +
        '<img src="' + A.img(p.img) + '" alt="' + esc(t(p.name)) + '" loading="' + (A.shot() ? 'eager' : 'lazy') + '" decoding="async">' +
        badge +
        (sold ? '<span class="card-sold">' + L('soldOut') + '</span>' : '') +
      '</a>' +
      '<button class="card-wish" data-wish="' + p.id + '" aria-label="' + L('addWish') + '">' + S.heart + '</button>' +
      '<div class="card-body">' +
        (cat ? '<div class="card-cat">' + esc(t(cat.name)) + '</div>' : '') +
        '<a class="card-name" data-go="/p/' + A.slugOf(p) + '">' + esc(t(p.name)) + '</a>' +
        '<div class="card-price">' + price + '</div>' +
        (opts.noAdd ? '' : '<button class="card-add" data-add="' + p.id + '"' + (sold ? ' disabled' : '') + '>' + (sold ? L('soldOut') : L('addToCart')) + '</button>') +
      '</div>' +
    '</article>';
  }

  function grid(list, opts) {
    return '<div class="grid grid-products">' + list.map(function (p) { return card(p, opts); }).join('') + '</div>';
  }

  function sectionHead(eyebrow, title, link) {
    return '<div class="section-head rv">' +
      '<div><div class="eyebrow">' + esc(eyebrow) + '</div><h2 class="display">' + esc(title) + '</h2></div>' +
      (link ? '<a class="link-arrow" data-go="' + link.href + '">' + esc(link.label) + ' ' + S.arrow + '</a>' : '') +
    '</div>';
  }

  function drawer() {
    return '<div class="drawer" data-drawer><div class="drawer-scrim" data-close="cart"></div>' +
      '<aside class="drawer-panel" role="dialog" aria-label="' + L('cart') + '">' +
        '<div class="drawer-head"><h3>' + L('cart') + ' <span class="drawer-count" data-count="cart">0</span></h3>' +
        '<button class="icon-btn" data-close="cart" aria-label="' + L('close') + '">' + S.close + '</button></div>' +
        '<div class="drawer-body" data-drawer-body></div>' +
      '</aside></div>';
  }
  function drawerBody() {
    var lines = A.cartLines();
    if (!lines.length) return '<div class="drawer-empty"><p>' + L('emptyCart') + '</p><button class="btn" data-go="/shop">' + L('continueShopping') + '</button></div>';
    var rows = lines.map(function (x, i) {
      return '<div class="drawer-line">' +
        '<img src="' + A.img(x.p.img) + '" alt="">' +
        '<div class="drawer-line-body"><a data-go="/p/' + A.slugOf(x.p) + '">' + esc(t(x.p.name)) + '</a>' +
        '<div class="drawer-line-meta">' + (x.v ? esc(t(x.v.name)) + ' · ' : '') + L('qty') + ' ' + x.line.qty + '</div>' +
        '<div class="drawer-line-price">' + money(x.total) + '</div></div>' +
        '<button class="icon-btn tiny" data-rm="' + i + '" aria-label="' + L('remove') + '">' + S.trash + '</button>' +
      '</div>';
    }).join('');
    var left = A.shipLeft();
    return rows +
      '<div class="drawer-foot">' +
        (left > 0 ? '<div class="ship-hint">' + L('freeShipLeft').replace('{n}', money(left)) + '</div>' : '<div class="ship-hint is-free">' + L('freeShip').replace('{n}', money(A.ship.freeOver)) + '</div>') +
        '<div class="drawer-total"><span>' + L('subtotal') + '</span><b>' + money(A.subtotal()) + '</b></div>' +
        '<button class="btn btn-block" data-go="/checkout">' + L('checkout') + '</button>' +
        '<button class="btn btn-ghost btn-block" data-go="/cart">' + L('cart') + '</button>' +
      '</div>';
  }

  function searchOverlay() {
    return '<div class="search-modal" data-search><div class="search-scrim" data-close="search"></div>' +
      '<div class="search-panel">' +
        '<div class="search-bar">' + S.search + '<input class="search-input" data-search-input placeholder="' + L('searchPlaceholder') + '" aria-label="' + L('search') + '"><button class="icon-btn" data-close="search" aria-label="' + L('close') + '">' + S.close + '</button></div>' +
        '<div class="search-results" data-search-results></div>' +
      '</div></div>';
  }

  function shell(route, inner) {
    return nav(route) + '<main id="main">' + inner + '</main>' + footer() + drawer() + searchOverlay() + '<div class="toast-host"></div>';
  }

  function bindShell() {
    document.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add]');
      if (add) {
        e.preventDefault();
        var p = A.find(add.getAttribute('data-add'));
        if (!p) return;
        var v = 0;
        if (A.add(p.id, v, 1)) {
          A.toast(L('added'));
          openDrawer('cart');
        }
        return;
      }
      var rm = e.target.closest('[data-rm]');
      if (rm) { e.preventDefault(); A.removeLine(Number(rm.getAttribute('data-rm'))); return; }
      var op = e.target.closest('[data-open]');
      if (op) { e.preventDefault(); openDrawer(op.getAttribute('data-open')); return; }
      var cl = e.target.closest('[data-close]');
      if (cl) { e.preventDefault(); closeOverlays(); return; }
      if (e.target.closest('[data-menu]')) { e.preventDefault(); document.body.classList.toggle('menu-open'); return; }
    });
    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.matches('[data-news]')) {
        e.preventDefault();
        var i = f.querySelector('input');
        if (!i.value) { A.toast(L('emailRequired')); return; }
        A.toast(L('subscribed')); f.reset();
      }
    });
    document.addEventListener('input', function (e) {
      if (e.target.matches('[data-search-input]')) {
        var q = e.target.value.trim().toLowerCase();
        var box = document.querySelector('[data-search-results]');
        if (!box) return;
        if (!q) { box.innerHTML = '<div class="search-hint">' + L('searchPlaceholder') + '</div>'; return; }
        var hits = cfg.products.filter(function (p) {
          var hay = (t(p.name) + ' ' + t(p.name) + ' ' + (p.tags || []).join(' ') + ' ' + t(p.desc)).toLowerCase();
          return hay.indexOf(q) > -1;
        }).slice(0, 6);
        box.innerHTML = hits.length ? hits.map(function (p) {
          return '<a class="search-hit" data-go="/p/' + A.slugOf(p) + '"><img src="' + A.img(p.img) + '" alt=""><span>' + esc(t(p.name)) + '<b>' + money(p.price) + '</b></span></a>';
        }).join('') : '<div class="search-hint">' + L('noResults') + '</div>';
      }
    });
    document.addEventListener('app:sync', function () {
      var body = document.querySelector('[data-drawer-body]');
      if (body) body.innerHTML = drawerBody();
    });
    document.addEventListener('app:route', function () {
      closeOverlays();
      var inp = document.querySelector('[data-search-input]');
      if (inp) inp.value = '';
    });
  }

  function openDrawer(kind) {
    if (kind === 'cart') {
      var body = document.querySelector('[data-drawer-body]');
      if (body) body.innerHTML = drawerBody();
      document.body.classList.add('drawer-open');
    } else if (kind === 'search') {
      document.body.classList.add('search-open');
      setTimeout(function () { var i = document.querySelector('[data-search-input]'); if (i) i.focus(); }, 60);
    }
  }
  function closeOverlays() {
    document.body.classList.remove('drawer-open', 'search-open', 'menu-open');
  }

  window.VIEW = {
    esc: esc, nav: nav, footer: footer, card: card, grid: grid, sectionHead: sectionHead,
    drawer: drawer, drawerBody: drawerBody, searchOverlay: searchOverlay, shell: shell,
    bindShell: bindShell, openDrawer: openDrawer, closeOverlays: closeOverlays, L: L, t: t, money: money
  };
})();
