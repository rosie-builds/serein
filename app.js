/* Serein: page composition. */
(function () {
  'use strict';
  var A = window.APP, cfg = A.cfg, S = A.SVG, V = window.VIEW, C = window.CVIEW;
  var esc = V.esc, L = V.L, t = V.t, money = V.money;
  var cat = function (id) { return cfg.categories.filter(function (c) { return c.id === id; })[0]; };
  var K = cfg.copy;
  function lines(o) { var parts = t(o).split('|'); return parts[0] + (parts[1] ? '<br>' + parts[1] : ''); }
  var picked = [];

  function banner() {
    var b = A.overlay().banner;
    if (!b || !b.on) return '';
    return '<div class="banner"><div class="banner-track"><span>' + esc(t(b)) + '</span><span>' + esc(t(b)) + '</span><span>' + esc(t(b)) + '</span></div></div>';
  }

  function hero() {
    var top = A.catalog()[3] || A.catalog()[0];
    return '<section class="bento wrap">' +
      '<div class="bento-tile bento-hero rv"><img src="' + A.img('s3-hero.jpg') + '" alt="Skincare on a bathroom ledge"><div class="bento-hero-copy">' +
        '<div class="eyebrow">' + esc(t(cfg.tagline)) + '</div>' +
        '<h1 class="hero-title">' + lines(K.heroTitle) + '</h1>' +
        '<p class="lede">' + esc(t(K.heroLede)) + '</p>' +
        '<div class="hero-actions"><button class="btn" data-go="/shop">' + L('shopAll') + '</button><button class="btn btn-ghost" data-go="/collections">' + L('shopByCategory') + '</button></div>' +
      '</div></div>' +
      '<div class="bento-tile bento-pick rv"><span class="tag">' + L('featured') + '</span>' +
        '<a class="bento-pick-img" data-go="/p/' + A.slugOf(top) + '"><img src="' + A.img(top.img) + '" alt="' + esc(t(top.name)) + '"></a>' +
        '<b>' + esc(t(top.name)) + '</b><em>' + money(top.price) + '</em>' +
        '<button class="btn btn-sm btn-block" data-add="' + top.id + '">' + L('addToCart') + '</button></div>' +
      '<div class="bento-tile bento-note rv"><p>“' + esc(t(K.noteQuote)) + '”</p><span>' + esc(t(K.noteLabel)) + '</span></div>' +
      '<div class="bento-tile bento-steps rv"><h3>' + esc(t(K.routineTitle)) + '</h3><ol>' + K.routineSteps.map(function (r, i) { return '<li><b>0' + (i + 1) + '</b>' + esc(t(r)) + '</li>'; }).join('') + '</ol></div>' +
    '</section>';
  }

  function ritual() {
    var items = [['cleansers', 0, '01'], ['serums', 1, '02'], ['moisturisers', 2, '03'], ['spf', 3, '04']];
    return '<section class="wrap section">' + V.sectionHead(t(K.ritualEyebrow), t(K.ritualTitle), { href: '/shop', label: L('viewAll') }) +
      '<div class="ritual">' + items.map(function (x) {
        var c = cat(x[0]);
        return '<a class="ritual-card rv" data-go="/shop/' + x[0] + '"><span class="ritual-n">' + x[2] + '</span>' +
          '<img src="' + A.img(c.img) + '" alt="' + esc(t(c.name)) + '"><b>' + esc(t(K.routineSteps[x[1]])) + '</b><span class="ritual-count">' + t(K.productsCount).replace('{n}', A.catalog().filter(function (p) { return p.cat === x[0]; }).length) + '</span></a>';
      }).join('') + '</div></section>';
  }

  function bestsellers() {
    var list = A.catalog().slice(0, 6);
    return '<section class="wrap section">' + V.sectionHead(t(K.bestEyebrow), t(K.bestTitle), { href: '/shop', label: L('viewAll') }) +
      '<div class="hscroll">' + list.map(function (p) { return V.card(p); }).join('') + '</div></section>';
  }

  function philosophy() {
    return '<section class="section philo"><div class="wrap"><div class="philo-grid">' + K.philo.map(function (n) {
      return '<div class="philo-item rv"><span>' + n.n + '</span><h3>' + esc(t(n.t)) + '</h3><p>' + esc(t(n.d)) + '</p></div>';
    }).join('') + '</div></div></section>';
  }

  function builder() {
    var steps = [['p01', 'Cleanse'], ['p04', 'Treat'], ['p02', 'Moisturise'], ['p06', 'Protect']];
    return '<section class="wrap section"><div class="builder rv"><div class="builder-copy"><div class="eyebrow">Routine builder</div>' +
      '<h2 class="display">Pick three, not seven.</h2><p>Tap the steps you want. The total updates, and the whole routine goes in the bag at once.</p></div>' +
      '<div class="builder-steps">' + steps.map(function (s) {
        var p = A.find(s[0]);
        return '<button class="bstep" data-bstep="' + s[0] + '"><span>' + s[1] + '</span><b>' + esc(t(p.name)) + '</b><em>' + money(p.price) + '</em></button>';
      }).join('') + '</div>' +
      '<div class="builder-foot"><div><span class="builder-total">' + money(0) + '</span><em>selected</em></div>' +
      '<button class="btn" data-badd>' + L('addToCart') + '</button></div></div></section>';
  }

  function journal() {
    return '<section class="wrap section">' + V.sectionHead(t(K.journalEyebrow), t(K.journalTitle), { href: '/journal', label: L('viewAll') }) +
      '<div class="journal-grid">' + cfg.journal.map(function (j, i) {
        return '<article class="journal-card rv"><span class="journal-n">0' + (i + 1) + '</span><h3>' + esc(t(j.t)) + '</h3><p>' + esc(t(j.d)) + '</p></article>';
      }).join('') + '</div></section>';
  }

  function home() { return hero() + ritual() + bestsellers() + philosophy() + builder() + journal(); }

  function collectionsPage() {
    return '<section class="wrap page-head"><div class="eyebrow">' + L('collections') + '</div><h1 class="display">Shop by step</h1>' +
      '<p class="lede">' + esc(t(cfg.shopLede)) + '</p></section>' +
      '<section class="wrap"><div class="cat-grid">' + cfg.categories.map(function (c) {
        return '<a class="cat-tile rv" data-go="/shop/' + c.id + '"><img src="' + A.img(c.img) + '" alt="' + esc(t(c.name)) + '">' +
          '<div><b>' + esc(t(c.name)) + '</b><span>' + t(K.itemsCount).replace('{n}', A.catalog().filter(function (p) { return p.cat === c.id; }).length) + '</span></div></a>';
      }).join('') + '</div></section>' + builder();
  }

  function journalPage() {
    return '<section class="wrap page-head"><h1 class="display">' + esc(t(K.journalTitle)) + '</h1></section>' +
      '<section class="wrap"><div class="journal-list">' + cfg.journal.map(function (j, i) {
        return '<article class="journal-post rv"><span class="journal-n">0' + (i + 1) + '</span><div><h2>' + esc(t(j.t)) + '</h2><p>' + esc(t(j.d)) + '</p></div></article>';
      }).join('') + '</div></section>';
  }

  function aboutPage() {
    return '<section class="wrap page-head"><div class="eyebrow">' + L('about') + '</div><h1 class="display">' + lines(K.aboutTitle) + '</h1>' +
      '<p class="lede">' + esc(t(K.aboutLede)) + '</p></section>' +
      '<section class="wrap about-grid"><figure class="rv"><img src="' + A.img('s3-edit.jpg') + '" alt="Skincare ritual flat lay"></figure>' +
      '<div class="rv"><h2 class="display">What we make</h2><p>A cleanser, a cream, a serum, a sunscreen and a handful of things for the bath. That is the range.</p>' +
      '<h2 class="display">What we do not claim</h2><p>No clinical results we have not run, no before and after photos, no ingredient that promises a decade. Skincare is maintenance, not magic.</p>' +
      '<button class="btn" data-go="/shop">' + L('shopAll') + '</button></div></section>';
  }

  function contactPage() {
    return '<section class="wrap page-head"><h1 class="display">' + esc(t(K.contactTitle)) + '</h1><p class="lede">' + esc(t(K.contactLede)) + '</p></section>' +
      '<section class="wrap contact-grid"><form class="contact-form rv" data-contact>' +
      '<label class="field"><span>' + L('name') + '</span><input class="input" name="name" required></label>' +
      '<label class="field"><span>' + L('email') + '</span><input class="input" name="email" type="email" required></label>' +
      '<label class="field"><span>' + esc(t(K.messageLabel)) + '</span><textarea class="input" name="msg" rows="4" required></textarea></label>' +
      '<button class="btn" type="submit">Send</button></form>' +
      '<aside class="contact-side rv"><h3>Studio hours</h3><p>Monday to Friday, 10:00 to 18:00 EET</p>' +
      '<h3>Skin questions</h3><p>We answer with what the formula does, not a diagnosis.</p>' +
      '<h3>Shipping</h3><p>Free over $70. Flat $6 under that.</p></aside></section>';
  }

  function bindBuilder() {
    document.addEventListener('click', function (e) {
      var s = e.target.closest('[data-bstep]');
      if (s) {
        e.preventDefault();
        var id = s.getAttribute('data-bstep');
        var i = picked.indexOf(id);
        if (i > -1) picked.splice(i, 1); else picked.push(id);
        s.classList.toggle('is-on');
        var box = s.closest('.builder');
        if (box) {
          var sum = picked.reduce(function (n, pid) { return n + A.find(pid).price; }, 0);
          box.querySelector('.builder-total').textContent = money(sum);
        }
        return;
      }
      var add = e.target.closest('[data-badd]');
      if (add) {
        e.preventDefault();
        if (!picked.length) { A.toast(A.state.lang === 'ar' ? 'اختاري خطوة أولًا' : 'Pick a step first'); return; }
        picked.forEach(function (pid) { A.add(pid, 0, 1); });
        A.toast(L('added'));
        V.openDrawer('cart');
        picked = [];
        Array.prototype.forEach.call(document.querySelectorAll('.bstep'), function (b) { b.classList.remove('is-on'); });
        var tot = document.querySelector('.builder-total');
        if (tot) tot.textContent = money(0);
      }
    });
  }


  function creditsPage() {
    var ar = A.state.lang === 'ar';
    var rows = (window.PHOTO_CREDITS || []).map(function (c) {
      var label = c.product || (ar ? 'صورة الاستوديو' : 'Studio image');
      return '<li class="credit-row"><span class="credit-file">' + esc(c.file.replace(/\.jpg$/, '')) + '</span>' +
        '<span class="credit-prod">' + esc(label) + '</span>' +
        '<a href="' + esc(c.page) + '" target="_blank" rel="noopener">' + (c.by ? '@' + esc(c.by.replace(/^@/, '')) : 'Unsplash') + '</a></li>';
    }).join('');
    return '<section class="wrap page-head"><h1 class="display">' + (ar ? 'حقوق الصور' : 'Photo credits') + '</h1>' +
      '<p class="lede">' + (ar
        ? 'كل صورة منتج في المتجر صورة حقيقية من Unsplash بترخيص Unsplash: مجانية للاستخدام التجاري وغير التجاري بدون إذن. كل صورة اتاختارت لتطابق المنتج اللي عليها ومخزّنة في الريبو نفسه مش مربوطة من موقع تاني. اسم المصور وصفحة الصورة مذكورين لكل ملف.'
        : 'Every product photo in this store is a real photograph from Unsplash, used under the Unsplash License: free for commercial and non-commercial use, no permission needed. Each photo was chosen to match the product it sits on, and every file is served from this repo rather than hotlinked. Photographer and photo page are listed for each file.') + '</p></section>' +
      '<section class="wrap"><ul class="credits">' + rows + '</ul>' +
      '<p class="fine">' + (ar
        ? 'الصور منقّاة ومقصوصة محليًا. لو صورة اتشالت من Unsplash بتفضل موجودة في الريبو.'
        : 'Images are cropped and compressed locally. If a photo is removed from Unsplash it stays in this repo, so the store keeps working.') + '</p></section>';
  }

  function render(route) {
    var inner;
    switch (route.name) {
      case 'home': inner = home(); break;
      case 'shop': inner = C.shop(route); break;
      case 'p': inner = C.product(route); break;
      case 'cart': inner = C.cart(); break;
      case 'checkout': inner = C.checkout(); break;
      case 'order': inner = C.orderDone(route.param); break;
      case 'wishlist': inner = C.wishlist(); break;
      case 'account': inner = C.account(); break;
      case 'collections': inner = collectionsPage(); break;
      case 'journal': inner = journalPage(); break;
      case 'about': inner = aboutPage(); break;
      case 'contact': inner = contactPage(); break;
      case 'credits': inner = creditsPage(); break;
      default: inner = C.notFound();
    }
    return banner() + V.shell(route, inner);
  }

  V.bindShell(); C.bind(); bindBuilder();
  document.addEventListener('submit', function (e) {
    if (e.target.matches('[data-contact]')) {
      e.preventDefault();
      A.toast(A.state.lang === 'ar' ? 'تم إرسال رسالتك' : 'Message sent');
      e.target.reset();
    }
  });
  A.mount(render);
})();
