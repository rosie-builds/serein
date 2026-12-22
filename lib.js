/* Shared storefront engine: state, cart, wishlist, orders, router, i18n, theme. */
(function () {
  'use strict';
  var cfg = window.STORE;
  var KEY = 'store:' + cfg.slug;
  var SHIP = cfg.shipping || { freeOver: 75, fee: 6.5 };

  var SVG = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 7.5h11.6l-1.1 11a2 2 0 0 1-2 1.8H9.3a2 2 0 0 1-2-1.8l-1.1-11Z"/><path d="M9.2 7.5a2.8 2.8 0 0 1 5.6 0"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.2S4.8 15.6 4.8 10.4A3.9 3.9 0 0 1 12 8.2a3.9 3.9 0 0 1 7.2 2.2c0 5.2-7.2 9.8-7.2 9.8Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="11" cy="11" r="6.2"/><path d="m15.6 15.6 4 4"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.4A8.2 8.2 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9.5 7V5.2h5V7M7 7l.8 12.2h8.4L17 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c1.1-3.5 3.8-5.2 7.2-5.2s6.1 1.7 7.2 5.2"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.4 4.6 2.4 6.9 7 7.5-4.6.6-6.6 2.9-7 7.5-.4-4.6-2.4-6.9-7-7.5 4.6-.6 6.6-2.9 7-7.5Z"/></svg>'
  };

  var state = { cart: [], wish: [], orders: [], account: null, coupon: null, lang: 'en', theme: 'light', seen: [] };

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        ['cart', 'wish', 'orders', 'account', 'coupon', 'lang', 'theme', 'seen'].forEach(function (k) {
          if (s[k] !== undefined) state[k] = s[k];
        });
      }
    } catch (e) {}
  }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function money(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    var s = Number.isInteger(v) ? String(v) : v.toFixed(2);
    return (cfg.currency || '$') + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function t(o) { if (o == null) return ''; if (typeof o === 'string') return o; return o[state.lang] || o.en || ''; }
  function L(k) {
    var a = (cfg.ui && cfg.ui[state.lang]) || {};
    var b = (cfg.ui && cfg.ui.en) || {};
    return a[k] || b[k] || (window.UI && (window.UI[state.lang] && window.UI[state.lang][k] || window.UI.en[k])) || k;
  }
  function overlay() {
    try { return JSON.parse(localStorage.getItem('admin:' + cfg.slug)) || {}; } catch (e) { return {}; }
  }
  function catalog() {
    var o = overlay();
    var dead = o.deleted || [];
    var ov = o.overrides || {};
    var base = cfg.products.filter(function (p) { return dead.indexOf(p.id) < 0; }).map(function (p) {
      var m = ov[p.id]; if (!m) return p;
      var c = Object.assign({}, p); if (m.price != null) c.price = m.price; if (m.stock != null) c.stock = m.stock;
      if (m.name) c.name = m.name; if (m.hidden) c.hidden = true;
      return c;
    }).filter(function (p) { return !p.hidden; });
    var extra = (o.products || []).filter(function (p) { return dead.indexOf(p.id) < 0; });
    return base.concat(extra);
  }
  function find(id) { return catalog().filter(function (p) { return p.id === id || p.slug === id; })[0]; }
  function slugOf(p) { return p.slug || p.id; }
  function img(src) { if (!src) return ''; return /^(data:|https?:|\/)/.test(src) ? src : (cfg.imgBase || 'assets/img/') + src; }
  function priceOf(p, v) {
    var vv = p.variants && p.variants.options ? p.variants.options[v || 0] : null;
    return p.price + (vv && vv.delta ? vv.delta : 0);
  }
  function stockOf(p) { return p.stock === undefined ? 20 : p.stock; }
  function available(p) { return stockOf(p) > 0; }

  function cartCount() { return state.cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartLines() {
    return state.cart.map(function (l) {
      var p = find(l.pid); if (!p) return null;
      var v = p.variants && p.variants.options ? p.variants.options[l.vid || 0] : null;
      return { line: l, p: p, v: v, unit: priceOf(p, l.vid || 0), total: priceOf(p, l.vid || 0) * l.qty };
    }).filter(Boolean);
  }
  function subtotal() { return cartLines().reduce(function (n, x) { return n + x.total; }, 0); }

  function discount() {
    var c = state.coupon; if (!c) return 0;
    var sub = subtotal();
    if (c.min && sub < c.min) return 0;
    var d = c.type === 'pct' ? sub * (c.value / 100) : c.value;
    return Math.min(d, sub);
  }
  function shipFee() {
    var sub = subtotal() - discount();
    if (!sub) return 0;
    return sub >= SHIP.freeOver ? 0 : SHIP.fee;
  }
  function total() { return Math.max(0, subtotal() - discount() + shipFee()); }
  function shipLeft() { return Math.max(0, SHIP.freeOver - (subtotal() - discount())); }

  function add(pid, vid, qty) {
    var p = find(pid); if (!p || !available(p)) return false;
    qty = qty || 1;
    var hit = state.cart.filter(function (l) { return l.pid === p.id && (l.vid || 0) === (vid || 0); })[0];
    if (hit) hit.qty = Math.min(stockOf(p), hit.qty + qty);
    else state.cart.push({ pid: p.id, vid: vid || 0, qty: Math.min(stockOf(p), qty) });
    write(); sync();
    return true;
  }
  function setQty(i, q) {
    var l = state.cart[i]; if (!l) return;
    if (q <= 0) state.cart.splice(i, 1); else l.qty = Math.min(stockOf(find(l.pid)), q);
    write(); sync();
  }
  function removeLine(i) { state.cart.splice(i, 1); write(); sync(); }
  function clearCart() { state.cart = []; state.coupon = null; write(); sync(); }

  function inWish(pid) { return state.wish.indexOf(pid) > -1; }
  function toggleWish(pid) {
    var i = state.wish.indexOf(pid);
    if (i > -1) state.wish.splice(i, 1); else state.wish.push(pid);
    write(); sync();
    return inWish(pid);
  }

  function applyCoupon(code) {
    code = (code || '').trim().toUpperCase();
    var all = (cfg.coupons || []).concat(overlay().coupons || []);
    var c = all.filter(function (x) { return x.code === code; })[0];
    if (!c) return { ok: false, msg: L('couponBad') };
    if (c.min && subtotal() < c.min) return { ok: false, msg: L('couponMin').replace('{n}', money(c.min)) };
    state.coupon = c; write(); sync();
    return { ok: true, msg: L('couponOk') };
  }
  function clearCoupon() { state.coupon = null; write(); sync(); }

  function placeOrder(customer) {
    var lines = cartLines();
    if (!lines.length) return null;
    var n = (state.orders.length + 1);
    var o = {
      id: (cfg.orderPrefix || 'ORD') + '-' + String(1000 + n),
      ts: Date.now(),
      items: lines.map(function (x) {
        return { pid: x.p.id, name: x.p.name, variant: x.v ? x.v.name : null, qty: x.line.qty, price: x.unit };
      }),
      sub: subtotal(), disc: discount(), ship: shipFee(), total: total(),
      coupon: state.coupon ? state.coupon.code : null,
      customer: customer, status: 'new'
    };
    state.orders.unshift(o);
    if (!state.account && customer && customer.email) state.account = { name: customer.name, email: customer.email, phone: customer.phone || '' };
    clearCart();
    write();
    return o;
  }
  function orders() { return state.orders; }

  function setLang(l) { state.lang = l; write(); chrome(); document.dispatchEvent(new CustomEvent('app:lang')); }
  function setTheme(t) { state.theme = t; write(); chrome(); }
  function toggleTheme() { setTheme(state.theme === 'light' ? 'dark' : 'light'); }

  function chrome() {
    var h = document.documentElement;
    h.setAttribute('data-theme', state.theme);
    h.setAttribute('lang', state.lang);
    h.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    var tt = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < tt.length; i++) tt[i].innerHTML = state.theme === 'light' ? SVG.moon : SVG.sun;
    var lt = document.querySelectorAll('[data-lang-toggle]');
    for (var j = 0; j < lt.length; j++) lt[j].textContent = state.lang === 'en' ? 'AR' : 'EN';
    sync();
  }
  function sync() {
    var c = cartCount();
    var badges = document.querySelectorAll('[data-count="cart"]');
    for (var i = 0; i < badges.length; i++) { badges[i].textContent = c; badges[i].classList.toggle('is-on', c > 0); }
    var w = state.wish.length;
    var wb = document.querySelectorAll('[data-count="wish"]');
    for (var j = 0; j < wb.length; j++) { wb[j].textContent = w; wb[j].classList.toggle('is-on', w > 0); }
    var hearts = document.querySelectorAll('[data-wish]');
    for (var k = 0; k < hearts.length; k++) hearts[k].classList.toggle('is-on', inWish(hearts[k].getAttribute('data-wish')));
    document.dispatchEvent(new CustomEvent('app:sync'));
  }

  function toast(msg) {
    var host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; document.body.appendChild(host); }
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    host.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    setTimeout(function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 320); }, 2400);
  }

  function parse() {
    var h = (location.hash || '#/').replace(/^#/, '');
    var parts = h.split('?');
    var path = parts[0].replace(/^\/+|\/+$/g, '');
    var q = {};
    (parts[1] || '').split('&').forEach(function (kv) {
      if (!kv) return; var a = kv.split('='); q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || '');
    });
    var seg = path ? path.split('/') : [];
    return { path: path, seg: seg, q: q, name: seg[0] || 'home', param: seg[1] || '' };
  }
  function go(hash) {
    if (location.hash === '#' + hash) render(); else location.hash = hash;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'auto' : 'auto' });
  }

  function reveal(root) {
    var els = (root || document).querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) { for (var i = 0; i < els.length; i++) els[i].classList.add('in'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  var SHOT = location.search.indexOf('shot') > -1;
  window.__SHOT = SHOT;
  var renderFn = null;
  function mount(fn) {
    renderFn = fn;
    read(); chrome();
    window.addEventListener('hashchange', render);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-go]');
      if (a) { e.preventDefault(); go(a.getAttribute('data-go')); return; }
      var th = e.target.closest('[data-theme-toggle]');
      if (th) { e.preventDefault(); toggleTheme(); return; }
      var lg = e.target.closest('[data-lang-toggle]');
      if (lg) { e.preventDefault(); setLang(state.lang === 'en' ? 'ar' : 'en'); return; }
      var ws = e.target.closest('[data-wish]');
      if (ws) {
        e.preventDefault();
        var on = toggleWish(ws.getAttribute('data-wish'));
        toast(on ? L('wishOn') : L('wishOff'));
        if (renderFn && document.body.dataset.rerenderWish === '1') render();
        return;
      }
    });
    render();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }
  function render() {
    var r = parse();
    var app = document.getElementById('app');
    if (!app || !renderFn) return;
    app.innerHTML = renderFn(r) || '';
    if (SHOT) { var im = app.querySelectorAll('img'); for (var q = 0; q < im.length; q++) im[q].loading = 'eager'; }
    app.dataset.route = r.name;
    chrome(); reveal(app);
    document.dispatchEvent(new CustomEvent('app:route', { detail: r }));
  }

  window.APP = {
    shot: function () { return SHOT; }, cfg: cfg, state: state, SVG: SVG, t: t, L: L, money: money, find: find, slugOf: slugOf, img: img,
    priceOf: priceOf, catalog: catalog, overlay: overlay, stockOf: stockOf, available: available, cartLines: cartLines, cartCount: cartCount,
    subtotal: subtotal, discount: discount, shipFee: shipFee, total: total, shipLeft: shipLeft, ship: SHIP,
    add: add, setQty: setQty, removeLine: removeLine, clearCart: clearCart,
    inWish: inWish, toggleWish: toggleWish, applyCoupon: applyCoupon, clearCoupon: clearCoupon,
    placeOrder: placeOrder, orders: orders, setLang: setLang, setTheme: setTheme, toggleTheme: toggleTheme,
    chrome: chrome, sync: sync, toast: toast, parse: parse, go: go, mount: mount, render: render, reveal: reveal,
    save: write
  };
})();
