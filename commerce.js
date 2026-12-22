/* Shared commerce views: shop, product, cart, checkout, wishlist, account. */
(function () {
  'use strict';
  var A = window.APP, cfg = A.cfg, S = A.SVG, V = window.VIEW;
  var esc = V.esc, L = V.L, t = V.t, money = V.money;
  var picked = 0;

  function cats() { return cfg.categories || []; }
  function catName(id) { var c = cats().filter(function (x) { return x.id === id; })[0]; return c ? t(c.name) : ''; }

  function filtered(route) {
    var q = (route.q.q || '').toLowerCase().trim();
    var cat = route.param || route.q.cat || '';
    var sort = route.q.sort || 'featured';
    var max = Number(route.q.max || 0);
    var list = cfg.products.slice();
    if (cat && cat !== 'all') list = list.filter(function (p) { return p.cat === cat; });
    if (q) list = list.filter(function (p) {
      var hay = (t(p.name) + ' ' + (p.tags || []).join(' ') + ' ' + t(p.desc) + ' ' + catName(p.cat)).toLowerCase();
      return hay.indexOf(q) > -1;
    });
    if (max) list = list.filter(function (p) { return p.price <= max; });
    if (sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'new') list.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); });
    return { list: list, q: q, cat: cat, sort: sort, max: max };
  }

  function chips(active) {
    var all = '<button class="chip' + (!active || active === 'all' ? ' is-on' : '') + '" data-go="/shop">' + L('all') + '</button>';
    return '<div class="chips">' + all + cats().map(function (c) {
      return '<button class="chip' + (active === c.id ? ' is-on' : '') + '" data-go="/shop/' + c.id + '">' + esc(t(c.name)) + '</button>';
    }).join('') + '</div>';
  }

  function shop(route) {
    var f = filtered(route);
    var title = f.cat && f.cat !== 'all' ? catName(f.cat) : L('allProducts');
    var sorts = [['featured', L('sortFeatured')], ['low', L('priceLow')], ['high', L('priceHigh')], ['new', L('newest')]];
    var sortSel = '<div class="select-wrap"><select class="select" data-sort aria-label="' + L('sort') + '">' + sorts.map(function (s) {
      return '<option value="' + s[0] + '"' + (f.sort === s[0] ? ' selected' : '') + '>' + s[1] + '</option>';
    }).join('') + '</select></div>';
    var prices = [['', L('all')], ['40', L('under') + ' ' + money(40)], ['90', L('under') + ' ' + money(90)], ['150', L('under') + ' ' + money(150)]];
    var priceChips = '<div class="chips chips-sm">' + prices.map(function (p) {
      var on = (p[0] === '' && !f.max) || (p[0] && String(f.max) === p[0]);
      return '<button class="chip' + (on ? ' is-on' : '') + '" data-max="' + p[0] + '">' + esc(p[1]) + '</button>';
    }).join('') + '</div>';
    return '<section class="page-head wrap"><div class="eyebrow">' + esc(t(cfg.tagline)) + '</div>' +
      '<h1 class="display">' + esc(title) + '</h1>' +
      '<p class="lede">' + esc(t(cfg.shopLede)) + '</p></section>' +
      '<section class="wrap shop-bar">' + chips(f.cat) +
        '<div class="shop-tools"><form class="shop-search" data-shop-search><input class="input" name="q" value="' + esc(f.q) + '" placeholder="' + L('searchPlaceholder') + '" aria-label="' + L('search') + '"><button class="btn btn-sm" type="submit">' + L('search') + '</button></form>' + sortSel + '</div>' +
      '</section>' +
      '<section class="wrap shop-meta"><span class="count-note">' + L('showing') + ' ' + f.list.length + ' ' + L('of') + ' ' + cfg.products.length + '</span>' + priceChips + '</section>' +
      '<section class="wrap shop-grid">' + (f.list.length ? V.grid(f.list) : '<div class="empty"><p>' + L('noResults') + '</p><button class="btn" data-go="/shop">' + L('clearAll') + '</button></div>') + '</section>';
  }

  function product(route) {
    var p = A.find(route.param);
    if (!p) return notFound();
    picked = 0;
    var cat = catName(p.cat);
    var opts = p.variants && p.variants.options ? p.variants.options : null;
    var variantHtml = opts ? '<div class="pdp-variants"><div class="label-row"><span>' + esc(t(p.variants.label)) + '</span><b data-variant-name>' + esc(t(opts[0].name)) + '</b></div>' +
      '<div class="opts">' + opts.map(function (o, i) {
        var sw = o.hex ? ' style="--sw:' + o.hex + '"' : '';
        return '<button class="opt' + (i === 0 ? ' is-on' : '') + (o.hex ? ' opt-sw' : '') + '" data-variant="' + i + '"' + sw + '>' + (o.hex ? '<i class="sw"></i>' : '') + '<span>' + esc(t(o.name)) + '</span></button>';
      }).join('') + '</div></div>' : '';
    var gallery = [p.img].concat(p.gallery || [cfg.editorial]).filter(Boolean);
    var thumbs = gallery.map(function (g, i) {
      return '<button class="pdp-thumb' + (i === 0 ? ' is-on' : '') + '" data-shot="' + A.img(g) + '"><img src="' + A.img(g) + '" alt=""></button>';
    }).join('');
    var rel = cfg.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    if (rel.length < 4) rel = rel.concat(cfg.products.filter(function (x) { return x.cat !== p.cat && x.id !== p.id; }).slice(0, 4 - rel.length));
    var stock = A.stockOf(p);
    return '<section class="wrap pdp">' +
      '<div class="pdp-media"><div class="pdp-main"><img data-main src="' + A.img(gallery[0]) + '" alt="' + esc(t(p.name)) + '"></div><div class="pdp-thumbs">' + thumbs + '</div></div>' +
      '<div class="pdp-info">' +
        '<nav class="crumbs"><a data-go="/shop">' + L('shop') + '</a><span>/</span><a data-go="/shop/' + p.cat + '">' + esc(cat) + '</a></nav>' +
        '<h1 class="display">' + esc(t(p.name)) + '</h1>' +
        '<div class="pdp-price"><span data-price>' + money(A.priceOf(p, 0)) + '</span>' + (p.was ? '<s class="was">' + money(p.was) + '</s>' : '') + (stock <= 5 && stock > 0 ? '<span class="low">' + L('lowStock') + '</span>' : '') + '</div>' +
        '<p class="pdp-desc">' + esc(t(p.desc)) + '</p>' +
        variantHtml +
        '<div class="pdp-buy"><div class="stepper"><button class="icon-btn" data-step="-1" aria-label="' + L('qty') + '">' + S.minus + '</button><input class="qty-input" data-qty-input type="text" inputmode="numeric" value="1" aria-label="' + L('qty') + '"><button class="icon-btn" data-step="1" aria-label="' + L('qty') + '">' + S.plus + '</button></div>' +
          '<button class="btn btn-lg" data-add-pdp="' + p.id + '"' + (stock > 0 ? '' : ' disabled') + '>' + (stock > 0 ? L('addToCart') : L('soldOut')) + '</button>' +
          '<button class="btn btn-ghost btn-icon" data-wish="' + p.id + '" aria-label="' + L('addWish') + '">' + S.heart + '</button></div>' +
        '<ul class="pdp-notes"><li>' + S.check + '<span>' + esc(t(cfg.shipNote)) + '</span></li><li>' + S.check + '<span>' + esc(t(cfg.returnNote)) + '</span></li></ul>' +
        '<div class="acc">' +
          accItem(L('details'), t(p.details)) +
          accItem(L('materials'), t(cfg.materialsNote)) +
          accItem(L('delivery'), t(cfg.deliveryNote)) +
        '</div>' +
      '</div>' +
    '</section>' +
    '<section class="wrap section">' + V.sectionHead(L('related'), L('related'), { href: '/shop', label: L('viewAll') }) + V.grid(rel) + '</section>';
  }

  function accItem(title, body) {
    return '<details class="acc-item"><summary>' + esc(title) + '<i>' + S.plus + '</i></summary><div class="acc-body">' + esc(body) + '</div></details>';
  }

  function cart() {
    var lines = A.cartLines();
    if (!lines.length) return '<section class="wrap empty-page"><h1 class="display">' + L('cart') + '</h1><p class="lede">' + L('emptyCart') + '</p><button class="btn" data-go="/shop">' + L('continueShopping') + '</button></section>';
    var rows = lines.map(function (x, i) {
      return '<div class="line">' +
        '<a class="line-media" data-go="/p/' + A.slugOf(x.p) + '"><img src="' + A.img(x.p.img) + '" alt=""></a>' +
        '<div class="line-body"><a class="line-name" data-go="/p/' + A.slugOf(x.p) + '">' + esc(t(x.p.name)) + '</a>' +
          '<div class="line-meta">' + (x.v ? esc(t(x.v.name)) + ' · ' : '') + money(x.unit) + '</div>' +
          '<div class="line-tools"><div class="stepper"><button class="icon-btn" data-line-step="' + i + '|-1">' + S.minus + '</button><span>' + x.line.qty + '</span><button class="icon-btn" data-line-step="' + i + '|1">' + S.plus + '</button></div>' +
          '<button class="link" data-rm="' + i + '">' + L('remove') + '</button></div></div>' +
        '<div class="line-total">' + money(x.total) + '</div>' +
      '</div>';
    }).join('');
    return '<section class="wrap page-head"><h1 class="display">' + L('cart') + '</h1></section>' +
      '<section class="wrap cart-layout"><div class="cart-lines">' + rows + '<button class="link-arrow" data-go="/shop">' + L('continueShopping') + '</button></div>' +
      '<aside class="summary">' + summaryHtml(true) + '</aside></section>';
  }

  function summaryHtml(withCoupon) {
    var d = A.discount(), sh = A.shipFee();
    return '<h3>' + L('orderSummary') + '</h3>' +
      (withCoupon ? '<form class="coupon" data-coupon><input class="input" name="code" placeholder="' + L('couponCode') + '" aria-label="' + L('couponCode') + '" value="' + (A.state.coupon ? esc(A.state.coupon.code) : '') + '"><button class="btn btn-sm" type="submit">' + L('apply') + '</button></form>' +
        (A.state.coupon ? '<div class="coupon-on"><span>' + esc(A.state.coupon.code) + '</span><button class="link" data-coupon-clear>' + L('remove') + '</button></div>' : '') : '') +
      '<div class="sum-row"><span>' + L('subtotal') + '</span><b>' + money(A.subtotal()) + '</b></div>' +
      (d ? '<div class="sum-row is-disc"><span>' + L('discount') + '</span><b>-' + money(d) + '</b></div>' : '') +
      '<div class="sum-row"><span>' + L('shipping') + '</span><b>' + (sh ? money(sh) : L('free')) + '</b></div>' +
      '<div class="sum-row sum-total"><span>' + L('total') + '</span><b>' + money(A.total()) + '</b></div>' +
      '<p class="sum-note">' + L('shippingNote') + '</p>' +
      '<button class="btn btn-block btn-lg" data-go="/checkout">' + L('checkout') + '</button>';
  }

  function checkout() {
    var lines = A.cartLines();
    if (!lines.length) return '<section class="wrap empty-page"><h1 class="display">' + L('checkout') + '</h1><p class="lede">' + L('emptyCart') + '</p><button class="btn" data-go="/shop">' + L('continueShopping') + '</button></section>';
    var ac = A.state.account || {};
    return '<section class="wrap page-head"><div class="eyebrow">' + L('checkout') + '</div><h1 class="display">' + L('checkout') + '</h1></section>' +
      '<section class="wrap checkout-layout">' +
        '<form class="checkout-form" data-checkout>' +
          '<fieldset><legend>01 · ' + L('details') + '</legend>' +
            '<label class="field"><span>' + L('name') + '</span><input class="input" name="name" required value="' + esc(ac.name || '') + '"></label>' +
            '<label class="field"><span>' + L('email') + '</span><input class="input" name="email" type="email" required value="' + esc(ac.email || '') + '"></label>' +
            '<label class="field"><span>' + L('phone') + '</span><input class="input" name="phone" value="' + esc(ac.phone || '') + '"></label>' +
          '</fieldset>' +
          '<fieldset><legend>02 · ' + L('shipping') + '</legend>' +
            '<label class="field"><span>' + L('address') + '</span><input class="input" name="address" required placeholder="' + esc(t(cfg.addressHint)) + '"></label>' +
            '<div class="field-row"><label class="field"><span>' + L('city') + '</span><input class="input" name="city" required></label>' +
            '<label class="field"><span>' + L('notes') + '</span><input class="input" name="notes"></label></div>' +
          '</fieldset>' +
          '<fieldset><legend>03 · ' + L('payment') + '</legend>' +
            '<label class="pay-opt is-on"><input type="radio" name="pay" value="cod" checked><span>' + L('cardDemo') + '</span></label>' +
            '<p class="fine">' + L('secure') + '</p>' +
          '</fieldset>' +
          '<button class="btn btn-lg btn-block" type="submit">' + L('placeOrder') + '</button>' +
          '<p class="fine center">' + L('secure') + '</p>' +
        '</form>' +
        '<aside class="summary"><h3>' + L('orderSummary') + '</h3>' +
          lines.map(function (x) {
            return '<div class="sum-line"><img src="' + A.img(x.p.img) + '" alt=""><div><b>' + esc(t(x.p.name)) + '</b><span>' + (x.v ? esc(t(x.v.name)) + ' · ' : '') + L('qty') + ' ' + x.line.qty + '</span></div><em>' + money(x.total) + '</em></div>';
          }).join('') +
          '<div class="sum-row"><span>' + L('subtotal') + '</span><b>' + money(A.subtotal()) + '</b></div>' +
          (A.discount() ? '<div class="sum-row is-disc"><span>' + L('discount') + '</span><b>-' + money(A.discount()) + '</b></div>' : '') +
          '<div class="sum-row"><span>' + L('shipping') + '</span><b>' + (A.shipFee() ? money(A.shipFee()) : L('free')) + '</b></div>' +
          '<div class="sum-row sum-total"><span>' + L('total') + '</span><b>' + money(A.total()) + '</b></div>' +
        '</aside>' +
      '</section>';
  }

  function orderDone(id) {
    var o = A.orders().filter(function (x) { return x.id === id; })[0];
    if (!o) return notFound();
    return '<section class="wrap done"><div class="done-badge">' + S.check + '</div>' +
      '<h1 class="display">' + L('orderPlaced') + '</h1>' +
      '<p class="lede">' + L('thanks') + '</p>' +
      '<div class="done-card"><div class="done-row"><span>' + L('orderId') + '</span><b>' + esc(o.id) + '</b></div>' +
      '<div class="done-row"><span>' + L('name') + '</span><b>' + esc(o.customer.name) + '</b></div>' +
      '<div class="done-row"><span>' + L('email') + '</span><b>' + esc(o.customer.email) + '</b></div>' +
      '<div class="done-row"><span>' + L('total') + '</span><b>' + money(o.total) + '</b></div></div>' +
      '<p class="fine">' + L('orderEmailNote') + '</p>' +
      '<button class="btn" data-go="/shop">' + L('backToShop') + '</button></section>';
  }

  function wishlist() {
    var list = A.state.wish.map(function (id) { return A.find(id); }).filter(Boolean);
    return '<section class="wrap page-head"><div class="eyebrow">' + L('account') + '</div><h1 class="display">' + L('wishlist') + '</h1></section>' +
      '<section class="wrap">' + (list.length ? V.grid(list) : '<div class="empty"><p>' + L('emptyWish') + '</p><button class="btn" data-go="/shop">' + L('continueShopping') + '</button></div>') + '</section>';
  }

  function account() {
    var ac = A.state.account;
    var ords = A.orders();
    var signBlock = ac ? '<div class="account-card"><div class="eyebrow">' + L('signedInAs') + '</div><h3>' + esc(ac.name) + '</h3><p class="fine">' + esc(ac.email) + '</p><button class="btn btn-ghost btn-sm" data-signout>' + L('signOut') + '</button></div>'
      : '<form class="account-card account-form" data-signin><div class="eyebrow">' + L('account') + '</div><h3>' + L('signIn') + '</h3>' +
        '<label class="field"><span>' + L('name') + '</span><input class="input" name="name" required></label>' +
        '<label class="field"><span>' + L('email') + '</span><input class="input" name="email" type="email" required></label>' +
        '<label class="field"><span>' + L('phone') + '</span><input class="input" name="phone"></label>' +
        '<button class="btn btn-block" type="submit">' + L('signIn') + '</button><p class="fine">' + L('secure') + '</p></form>';
    var rows = ords.length ? ords.map(function (o) {
      return '<div class="order-row"><div><b>' + esc(o.id) + '</b><span>' + new Date(o.ts).toLocaleDateString(A.state.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '</span></div>' +
        '<div class="order-items">' + o.items.map(function (i) { return esc(t(i.name)) + ' × ' + i.qty; }).join('<br>') + '</div>' +
        '<div class="order-total">' + money(o.total) + '<em class="status">' + esc(o.status) + '</em></div></div>';
    }).join('') : '<p class="fine">' + L('emptyOrders') + '</p>';
    return '<section class="wrap page-head"><div class="eyebrow">' + L('account') + '</div><h1 class="display">' + L('account') + '</h1></section>' +
      '<section class="wrap account-layout">' + signBlock + '<div class="orders-card"><h3>' + L('myOrders') + '</h3>' + rows + '</div></section>';
  }

  function notFound() {
    return '<section class="wrap empty-page"><h1 class="display">404</h1><p class="lede">' + L('page404') + '</p><button class="btn" data-go="/">' + L('goHome') + '</button></section>';
  }

  function bind() {
    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.matches('[data-shop-search]')) {
        e.preventDefault();
        var q = f.querySelector('input').value.trim();
        A.go('/shop' + (q ? '?q=' + encodeURIComponent(q) : ''));
      } else if (f.matches('[data-coupon]')) {
        e.preventDefault();
        var r = A.applyCoupon(f.querySelector('input').value);
        A.toast(r.msg);
        if (r.ok) A.render();
      } else if (f.matches('[data-checkout]')) {
        e.preventDefault();
        var d = new FormData(f);
        var c = { name: (d.get('name') || '').toString().trim(), email: (d.get('email') || '').toString().trim(), phone: (d.get('phone') || '').toString().trim(), address: (d.get('address') || '').toString().trim(), city: (d.get('city') || '').toString().trim(), notes: (d.get('notes') || '').toString().trim() };
        if (!c.name || !c.email) { A.toast(L('needName')); return; }
        if (!c.address || !c.city) { A.toast(L('needAddress')); return; }
        var o = A.placeOrder(c);
        if (o) { A.go('/order/' + o.id); }
      } else if (f.matches('[data-signin]')) {
        e.preventDefault();
        var fd = new FormData(f);
        A.state.account = { name: (fd.get('name') || '').toString(), email: (fd.get('email') || '').toString(), phone: (fd.get('phone') || '').toString() };
        A.save(); A.toast(L('saveDetails')); A.render();
      }
    });
    document.addEventListener('change', function (e) {
      if (e.target.matches('[data-sort]')) {
        var r = A.parse();
        A.go('/shop' + (r.param ? '/' + r.param : '') + '?sort=' + e.target.value);
      }
    });
    document.addEventListener('click', function (e) {
      var mx = e.target.closest('[data-max]');
      if (mx) { e.preventDefault(); var r = A.parse(); var m = mx.getAttribute('data-max'); A.go('/shop' + (r.param ? '/' + r.param : '') + (m ? '?max=' + m : '')); return; }
      var lp = e.target.closest('[data-line-step]');
      if (lp) {
        e.preventDefault();
        var bits = lp.getAttribute('data-line-step').split('|');
        var i = Number(bits[0]), d = Number(bits[1]);
        var cur = A.state.cart[i]; if (!cur) return;
        A.setQty(i, cur.qty + d); A.render(); return;
      }
      var cl = e.target.closest('[data-coupon-clear]');
      if (cl) { e.preventDefault(); A.clearCoupon(); A.render(); return; }
      var so = e.target.closest('[data-signout]');
      if (so) { e.preventDefault(); A.state.account = null; A.save(); A.render(); return; }
      var op = e.target.closest('[data-variant]');
      if (op) {
        e.preventDefault();
        picked = Number(op.getAttribute('data-variant'));
        var wrap = op.closest('.opts');
        if (wrap) {
          Array.prototype.forEach.call(wrap.children, function (b) { b.classList.remove('is-on'); });
          op.classList.add('is-on');
          var p = A.find(A.parse().param);
          var nm = document.querySelector('[data-variant-name]');
          var pr = document.querySelector('[data-price]');
          if (nm && p.variants) nm.textContent = t(p.variants.options[picked].name);
          if (pr && p) pr.textContent = money(A.priceOf(p, picked));
        }
        return;
      }
      var sh = e.target.closest('[data-shot]');
      if (sh) {
        e.preventDefault();
        var main = document.querySelector('[data-main]');
        if (main) main.src = sh.getAttribute('data-shot');
        var sib = sh.parentNode.children;
        Array.prototype.forEach.call(sib, function (b) { b.classList.remove('is-on'); });
        sh.classList.add('is-on');
        return;
      }
      var st = e.target.closest('[data-step]');
      if (st) {
        e.preventDefault();
        var inp = document.querySelector('[data-qty-input]');
        if (!inp) return;
        var v = Math.max(1, Math.min(20, (Number(inp.value) || 1) + Number(st.getAttribute('data-step'))));
        inp.value = v; return;
      }
      var ap = e.target.closest('[data-add-pdp]');
      if (ap) {
        e.preventDefault();
        var id = ap.getAttribute('data-add-pdp');
        var inp2 = document.querySelector('[data-qty-input]');
        var q = Math.max(1, Number(inp2 ? inp2.value : 1) || 1);
        if (A.add(id, picked, q)) { A.toast(L('added')); V.openDrawer('cart'); }
      }
    });
  }

  window.CVIEW = { shop: shop, product: product, cart: cart, checkout: checkout, orderDone: orderDone, wishlist: wishlist, account: account, notFound: notFound, bind: bind, summaryHtml: summaryHtml };
})();
