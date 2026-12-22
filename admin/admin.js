/* Shared admin dashboard: orders, products, content, coupons, trash. Reached only at /admin. */
(function () {
  'use strict';
  var A = window.APP, cfg = A.cfg, V = window.VIEW, L = V.L, t = V.t, money = V.money, esc = V.esc;
  var root = document.getElementById('admin');
  var tab = 'overview';
  var UNLOCK = 'admin:unlocked:' + cfg.slug;

  function ov() { try { return JSON.parse(localStorage.getItem('admin:' + cfg.slug)) || {}; } catch (e) { return {}; } }
  function saveOv(o) { localStorage.setItem('admin:' + cfg.slug, JSON.stringify(o)); }

  function gate() {
    root.innerHTML = '<div class="adm-gate"><form class="adm-gate-box" data-gate>' +
      '<div class="adm-brand">' + esc(cfg.brand) + ' <span>admin</span></div>' +
      '<h1>Sign in</h1><p class="adm-fine">Staff area. Enter the studio passcode.</p>' +
      '<input class="adm-input" name="pass" type="password" placeholder="Passcode" autocomplete="current-password">' +
      '<button class="adm-btn" type="submit">Enter</button>' +
      '<p class="adm-fine" data-gate-msg></p></form></div>';
    root.querySelector('[data-gate]').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = e.target.querySelector('input').value.trim();
      if (v === cfg.adminPass) { sessionStorage.setItem(UNLOCK, '1'); app(); }
      else root.querySelector('[data-gate-msg]').textContent = 'Wrong passcode.';
    });
  }

  function stat(label, value, sub) {
    return '<div class="adm-stat"><span>' + label + '</span><b>' + value + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>';
  }

  function overview() {
    var o = ov(), orders = A.orders(), cat = A.catalog();
    var revenue = orders.reduce(function (n, x) { return n + x.total; }, 0);
    var low = cat.filter(function (p) { return A.stockOf(p) <= 5; }).length;
    var recent = orders.slice(0, 5).map(function (x) {
      return '<tr><td><b>' + esc(x.id) + '</b></td><td>' + esc(x.customer.name) + '</td><td>' + money(x.total) + '</td><td><span class="adm-pill s-' + x.status + '">' + esc(x.status) + '</span></td></tr>';
    }).join('') || '<tr><td colspan="4" class="adm-fine">No orders yet. Orders placed in the store appear here.</td></tr>';
    return '<div class="adm-grid">' +
      stat('Orders', orders.length, 'all time') +
      stat('Revenue', money(revenue), 'demo orders') +
      stat('Products', cat.length, o.products ? (o.products.length + ' added') : 'catalogue') +
      stat('Low stock', low, '5 or fewer') +
      '</div>' +
      '<div class="adm-card"><div class="adm-card-head"><h2>Recent orders</h2><button class="adm-btn ghost sm" data-tab="orders">All orders</button></div>' +
      '<table class="adm-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>' + recent + '</tbody></table></div>' +
      '<div class="adm-card"><div class="adm-card-head"><h2>Storefront</h2></div>' +
      '<p class="adm-fine">Your store is live at this URL. The dashboard is not linked anywhere on the site; reach it by typing /admin after the domain.</p>' +
      '<div class="adm-row"><button class="adm-btn ghost" data-open-store>Open storefront</button><button class="adm-btn ghost" data-reset-demo>Reset demo data</button></div></div>';
  }

  function orders() {
    var list = A.orders();
    if (!list.length) return '<div class="adm-card"><h2>Orders</h2><p class="adm-fine">No orders yet. Place a demo order in the storefront and it lands here.</p></div>';
    return '<div class="adm-card"><div class="adm-card-head"><h2>Orders</h2><span class="adm-fine">' + list.length + ' total</span></div>' +
      list.map(function (o) {
        return '<div class="adm-order"><div class="adm-order-top"><div><b>' + esc(o.id) + '</b><span class="adm-fine">' + new Date(o.ts).toLocaleString() + '</span></div>' +
          '<div class="adm-row"><select class="adm-select" data-status="' + esc(o.id) + '">' +
          ['new', 'packed', 'shipped', 'delivered', 'cancelled'].map(function (s) { return '<option' + (o.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
          '</select><button class="adm-btn ghost sm" data-del-order="' + esc(o.id) + '">Delete</button></div></div>' +
          '<div class="adm-order-body"><div><span class="adm-fine">Customer</span><p>' + esc(o.customer.name) + '<br>' + esc(o.customer.email) + '<br>' + esc(o.customer.phone || '') + '</p>' +
          '<span class="adm-fine">Ship to</span><p>' + esc(o.customer.address) + ', ' + esc(o.customer.city) + '</p></div>' +
          '<div><span class="adm-fine">Items</span><ul class="adm-items">' + o.items.map(function (i) { return '<li>' + esc(t(i.name)) + (i.variant ? ' · ' + esc(t(i.variant)) : '') + ' × ' + i.qty + '<em>' + money(i.price * i.qty) + '</em></li>'; }).join('') + '</ul>' +
          '<div class="adm-total">Total <b>' + money(o.total) + '</b></div></div></div></div>';
      }).join('') + '</div>';
  }

  function products() {
    var o = ov(), cat = A.catalog();
    var rows = cat.map(function (p) {
      return '<tr data-pid="' + p.id + '"><td><div class="adm-prod"><img src="' + A.img(p.img) + '" alt=""><div><b>' + esc(t(p.name)) + '</b><span class="adm-fine">' + esc(p.id) + ' · ' + esc(t((cfg.categories.filter(function (c) { return c.id === p.cat; })[0] || {}).name || p.cat)) + '</span></div></div></td>' +
        '<td><input class="adm-input sm" data-edit="price" value="' + p.price + '" inputmode="decimal"></td>' +
        '<td><input class="adm-input sm" data-edit="stock" value="' + A.stockOf(p) + '" inputmode="numeric"></td>' +
        '<td class="adm-row"><button class="adm-btn sm" data-save="' + p.id + '">Save</button><button class="adm-btn ghost sm" data-trash="' + p.id + '">Delete</button></td></tr>';
    }).join('');
    return '<div class="adm-card"><div class="adm-card-head"><h2>Products</h2><button class="adm-btn" data-tab="new">Add product</button></div>' +
      '<table class="adm-table"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="adm-fine">Changes save to this browser and update the storefront immediately. Deleting moves a product to the trash, it is never destroyed.</p></div>';
  }

  function newProduct() {
    return '<div class="adm-card"><div class="adm-card-head"><h2>Add a product</h2><button class="adm-btn ghost sm" data-tab="products">Back</button></div>' +
      '<form class="adm-form" data-new-product>' +
      '<div class="adm-fields"><label>Name (English)<input class="adm-input" name="nameEn" required></label>' +
      '<label>Name (Arabic)<input class="adm-input" name="nameAr" dir="rtl"></label>' +
      '<label>Price<input class="adm-input" name="price" inputmode="decimal" required></label>' +
      '<label>Stock<input class="adm-input" name="stock" inputmode="numeric" value="20"></label>' +
      '<label>Category<select class="adm-select" name="cat">' + cfg.categories.map(function (c) { return '<option value="' + c.id + '">' + esc(t(c.name)) + '</option>'; }).join('') + '</select></label>' +
      '<label>Short description (English)<input class="adm-input" name="descEn"></label>' +
      '<label>Short description (Arabic)<input class="adm-input" name="descAr" dir="rtl"></label>' +
      '<label>Photo<input class="adm-input" name="img" type="file" accept="image/*"></label></div>' +
      '<button class="adm-btn" type="submit">Save product</button></form></div>';
  }

  function content() {
    var o = ov(), b = o.banner || {};
    return '<div class="adm-card"><div class="adm-card-head"><h2>Storefront banner</h2></div>' +
      '<p class="adm-fine">A short line shown at the top of every page. Use it for a season, a sale or a shipping note.</p>' +
      '<form class="adm-form" data-banner><div class="adm-fields">' +
      '<label>English<input class="adm-input" name="en" value="' + esc(b.en || '') + '" placeholder="Spring edit is here"></label>' +
      '<label>Arabic<input class="adm-input" name="ar" dir="rtl" value="' + esc(b.ar || '') + '"></label>' +
      '<label class="adm-check"><input type="checkbox" name="on"' + (b.on ? ' checked' : '') + '> Show the banner</label></div>' +
      '<button class="adm-btn" type="submit">Save banner</button></form></div>' +
      '<div class="adm-card"><h2>Seasonal and discount sections</h2><p class="adm-fine">Mark products as seasonal or discounted from the Products tab by editing the price, then add a discount code below. The home page pulls its "seasonal" row from products tagged New.</p>' +
      '<div class="adm-row"><button class="adm-btn ghost" data-tab="coupons">Manage discount codes</button></div></div>';
  }

  function coupons() {
    var o = ov(), list = (cfg.coupons || []).concat(o.coupons || []);
    return '<div class="adm-card"><div class="adm-card-head"><h2>Discount codes</h2></div>' +
      '<table class="adm-table"><thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Minimum</th></tr></thead><tbody>' +
      list.map(function (c) {
        return '<tr><td><b>' + esc(c.code) + '</b>' + (c.custom ? ' <span class="adm-pill">new</span>' : '') + '</td><td>' + (c.type === 'pct' ? 'percent' : 'amount') + '</td><td>' + (c.type === 'pct' ? c.value + '%' : money(c.value)) + '</td><td>' + (c.min ? money(c.min) : 'none') + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<form class="adm-form" data-new-coupon><div class="adm-fields"><label>Code<input class="adm-input" name="code" required placeholder="SPRING15"></label>' +
      '<label>Percent off<input class="adm-input" name="value" inputmode="numeric" required placeholder="15"></label>' +
      '<label>Minimum spend<input class="adm-input" name="min" inputmode="decimal" placeholder="0"></label></div>' +
      '<button class="adm-btn" type="submit">Add code</button></form></div>';
  }

  function trash() {
    var o = ov(), tr = o.trash || [];
    return '<div class="adm-card"><div class="adm-card-head"><h2>Trash</h2><span class="adm-fine">' + tr.length + ' items</span></div>' +
      (tr.length ? '<table class="adm-table"><thead><tr><th>Product</th><th>Price</th><th></th></tr></thead><tbody>' + tr.map(function (p) {
        return '<tr><td>' + esc(t(p.name)) + '</td><td>' + money(p.price) + '</td><td class="adm-row"><button class="adm-btn sm" data-restore="' + p.id + '">Restore</button><button class="adm-btn ghost sm" data-purge="' + p.id + '">Delete forever</button></td></tr>';
      }).join('') + '</tbody></table>' : '<p class="adm-fine">Trash is empty.</p>') + '</div>';
  }

  function shell(body) {
    var tabs = [['overview', 'Overview'], ['orders', 'Orders'], ['products', 'Products'], ['content', 'Content'], ['coupons', 'Codes'], ['trash', 'Trash']];
    return '<aside class="adm-side"><div class="adm-brand">' + esc(cfg.brand) + ' <span>admin</span></div>' +
      '<nav>' + tabs.map(function (x) { return '<button class="adm-tab' + (tab === x[0] ? ' is-on' : '') + '" data-tab="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</nav>' +
      '<div class="adm-side-foot"><button class="adm-btn ghost sm" data-open-store>View store</button><button class="adm-btn ghost sm" data-lock>Lock</button></div></aside>' +
      '<main class="adm-main"><header class="adm-top"><h1>' + (tab.charAt(0).toUpperCase() + tab.slice(1)) + '</h1><span class="adm-fine">' + esc(cfg.brand) + '</span></header>' + body + '</main>';
  }

  function app() {
    if (sessionStorage.getItem(UNLOCK) !== '1') { gate(); return; }
    var body = tab === 'orders' ? orders() : tab === 'products' ? products() : tab === 'new' ? newProduct() : tab === 'content' ? content() : tab === 'coupons' ? coupons() : tab === 'trash' ? trash() : overview();
    root.innerHTML = shell(body);
    bind();
  }

  function bind() {
    root.onclick = function (e) {
      var tb = e.target.closest('[data-tab]');
      if (tb) { tab = tb.getAttribute('data-tab'); app(); return; }
      if (e.target.closest('[data-open-store]')) { location.href = '../index.html'; return; }
      if (e.target.closest('[data-lock]')) { sessionStorage.removeItem(UNLOCK); app(); return; }
      var sv = e.target.closest('[data-save]');
      if (sv) {
        var tr = sv.closest('tr'), id = sv.getAttribute('data-save'), o = ov();
        o.overrides = o.overrides || {};
        o.overrides[id] = { price: Number(tr.querySelector('[data-edit="price"]').value), stock: Number(tr.querySelector('[data-edit="stock"]').value) };
        saveOv(o); A.toast('Saved'); return;
      }
      var td = e.target.closest('[data-trash]');
      if (td) {
        var pid = td.getAttribute('data-trash'), o2 = ov(), p = A.find(pid);
        o2.deleted = (o2.deleted || []).concat([pid]);
        o2.trash = (o2.trash || []).concat([p]);
        o2.products = (o2.products || []).filter(function (x) { return x.id !== pid; });
        saveOv(o2); A.toast('Moved to trash'); app(); return;
      }
      var rs = e.target.closest('[data-restore]');
      if (rs) {
        var rid = rs.getAttribute('data-restore'), o3 = ov();
        o3.deleted = (o3.deleted || []).filter(function (x) { return x !== rid; });
        var back = (o3.trash || []).filter(function (x) { return x.id === rid; })[0];
        o3.trash = (o3.trash || []).filter(function (x) { return x.id !== rid; });
        if (back && !cfg.products.some(function (p) { return p.id === rid; })) o3.products = (o3.products || []).concat([back]);
        saveOv(o3); A.toast('Restored'); app(); return;
      }
      var pg = e.target.closest('[data-purge]');
      if (pg) {
        var gid = pg.getAttribute('data-purge'), o4 = ov();
        o4.trash = (o4.trash || []).filter(function (x) { return x.id !== gid; });
        saveOv(o4); app(); return;
      }
      var rd = e.target.closest('[data-reset-demo]');
      if (rd) { localStorage.removeItem('store:' + cfg.slug); localStorage.removeItem('admin:' + cfg.slug); A.toast('Demo data reset'); app(); return; }
      var doo = e.target.closest('[data-del-order]');
      if (doo) {
        var oid = doo.getAttribute('data-del-order');
        A.state.orders = A.orders().filter(function (x) { return x.id !== oid; });
        A.save(); app(); return;
      }
    };
    root.onchange = function (e) {
      if (e.target.matches('[data-status]')) {
        var id = e.target.getAttribute('data-status'), s = e.target.value;
        var o = A.orders().filter(function (x) { return x.id === id; })[0];
        if (o) { o.status = s; A.save(); A.toast('Order ' + id + ' → ' + s); }
      }
    };
    root.onsubmit = function (e) {
      e.preventDefault();
      var f = e.target;
      if (f.matches('[data-new-product]')) {
        var fd = new FormData(f), o = ov();
        var item = {
          id: 'x' + Date.now().toString(36),
          slug: 'custom-' + Date.now().toString(36),
          name: { en: fd.get('nameEn'), ar: fd.get('nameAr') || fd.get('nameEn') },
          price: Number(fd.get('price')) || 0,
          cat: fd.get('cat'),
          desc: { en: fd.get('descEn') || '', ar: fd.get('descAr') || fd.get('descEn') || '' },
          details: { en: 'Added from the dashboard.', ar: 'تمت إضافته من لوحة التحكم.' },
          stock: Number(fd.get('stock')) || 20,
          img: '',
          isNew: true
        };
        var file = f.querySelector('input[type=file]').files[0];
        var done = function () { o.products = (o.products || []).concat([item]); saveOv(o); A.toast('Product added'); tab = 'products'; app(); };
        if (file) {
          var rd = new FileReader();
          rd.onload = function () { item.img = rd.result; done(); };
          rd.readAsDataURL(file);
        } else { item.img = 'placeholder.jpg'; done(); }
      } else if (f.matches('[data-banner]')) {
        var bd = new FormData(f), o2 = ov();
        o2.banner = { en: bd.get('en'), ar: bd.get('ar'), on: !!bd.get('on') };
        saveOv(o2); A.toast('Banner saved');
      } else if (f.matches('[data-new-coupon]')) {
        var cd = new FormData(f), o3 = ov();
        o3.coupons = (o3.coupons || []).concat([{ code: String(cd.get('code')).toUpperCase(), type: 'pct', value: Number(cd.get('value')) || 10, min: Number(cd.get('min')) || 0, custom: true }]);
        saveOv(o3); A.toast('Code added'); app();
      }
    };
  }

  A.catalog = A.catalog;
  app();
})();
