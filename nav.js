/* ============================================================
   FerNode — account chip in the shop top bar
   Shows the signed-in name, the coin (credit) balance and a small
   menu. Loaded after config.js and shop.js on every page.

   Nothing here is secret: it only reads the public /api/auth/me
   endpoint with the visitor's own session cookie.
   ============================================================ */

(function () {
  'use strict';

  var API = (window.FERNODE_PAYMENTS_API || '').replace(/\/+$/, '');
  var state = { account: null, open: false, loaded: false };
  var rootCache = null;

  /* Guide pages live one or two folders down, so every link this script
     builds needs the same prefix the page itself uses. The top bar's own
     links already carry it; borrow theirs. */
  function root() {
    if (rootCache !== null) return rootCache;
    var node = document.querySelector('[data-auth-link]') || document.querySelector('[data-cart-link]');
    var href = node ? node.getAttribute('href') || '' : '';
    var at = href.search(/(?:account|cart)\.html/);
    rootCache = at > 0 ? href.slice(0, at) : '';
    return rootCache;
  }

  function accountLink(scope) {
    if (!scope) return null;
    var links = scope.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      if (/account\.html$/.test(links[i].getAttribute('href'))) return links[i];
    }
    return null;
  }

  function t(key, fallback) {
    if (window.FerI18n && typeof window.FerI18n.t === 'function') return window.FerI18n.t(key, fallback);
    return fallback || key;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function icon(path) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', path);
    svg.appendChild(p);
    return svg;
  }

  var ICON = {
    coin: 'M12 3v18M8 7h5.5a2.5 2.5 0 0 1 0 5H9m0 0h5a2.5 2.5 0 0 1 0 5H8',
    chevron: 'M6 9l6 6 6-6',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
    wallet: 'M3 7h15a3 3 0 0 1 3 3v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0V6a2 2 0 0 1 2-2h11',
    orders: 'M8 6h11M8 12h11M8 18h11M4 6h.01M4 12h.01M4 18h.01',
    logout: 'M15 12H4m0 0 4-4m-4 4 4 4M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4'
  };

  function money(satang) {
    var baht = (Number(satang) || 0) / 100;
    var locale = window.FerI18n && window.FerI18n.lang() === 'en' ? 'en-US' : 'th-TH';
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'THB',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(baht);
    } catch (error) {
      return '฿' + baht.toFixed(2);
    }
  }

  function displayName(account) {
    if (!account) return '';
    if (account.name && account.name.trim()) return account.name.trim();
    return String(account.email || '').split('@')[0];
  }

  function initial(account) {
    var name = displayName(account) || '?';
    return name.charAt(0).toUpperCase();
  }

  /* ------------------------------------------------------------ data */

  function load() {
    if (!API) {
      state.loaded = true;
      return Promise.resolve(null);
    }
    return fetch(API + '/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers: { accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (response) {
        if (!response.ok) return null;
        return response.json();
      })
      .then(function (body) {
        state.account = body && body.account ? body.account : null;
        state.loaded = true;
        return state.account;
      })
      .catch(function () {
        state.account = null;
        state.loaded = true;
        return null;
      });
  }

  function signOut() {
    if (!API) return Promise.resolve();
    return fetch(API + '/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { accept: 'application/json' }
    })
      .catch(function () {
        return null;
      })
      .then(function () {
        state.account = null;
        window.location.href = root() + 'account.html';
      });
  }

  /* ------------------------------------------------------------ markup */

  function buildCoin(account) {
    var pill = el('span', 'st-coin');
    pill.appendChild(icon(ICON.coin));
    var value = el('span', null, money(account.creditSatang));
    value.setAttribute('data-st-coin-value', '');
    pill.appendChild(value);
    if ((Number(account.creditSatang) || 0) < 10000) pill.classList.add('is-low');
    return pill;
  }

  function buildMenu(account) {
    var menu = el('div', 'st-menu');
    menu.setAttribute('role', 'menu');
    menu.hidden = true;

    var head = el('div', 'st-menu-head');
    head.appendChild(el('strong', null, displayName(account)));
    head.appendChild(el('span', null, account.email || ''));

    var balance = el('div', 'st-menu-balance');
    balance.appendChild(el('small', null, t('credit', 'Credit')));
    var amount = el('b', null, money(account.creditSatang));
    amount.setAttribute('data-st-coin-value', '');
    balance.appendChild(amount);
    head.appendChild(balance);
    menu.appendChild(head);

    function link(href, label, path) {
      var a = el('a', null, label);
      a.href = href;
      a.setAttribute('role', 'menuitem');
      a.appendChild(icon(path));
      // Keep the icon first in the visual order.
      a.insertBefore(a.lastChild, a.firstChild);
      return a;
    }

    menu.appendChild(link(root() + 'account.html', t('nav.account', 'My account'), ICON.user));
    menu.appendChild(link(root() + 'account.html#topup-title', t('nav.topup', 'Top up credit'), ICON.wallet));
    menu.appendChild(link(root() + 'account.html#orders-title', t('nav.orders', 'My orders'), ICON.orders));

    menu.appendChild(el('div', 'st-menu-sep'));

    var out = el('button', 'st-menu-signout', t('nav.signout', 'Sign out'));
    out.type = 'button';
    out.setAttribute('role', 'menuitem');
    out.appendChild(icon(ICON.logout));
    out.insertBefore(out.lastChild, out.firstChild);
    out.addEventListener('click', function () {
      out.disabled = true;
      signOut();
    });
    menu.appendChild(out);

    return menu;
  }

  function buildChip(account) {
    var wrap = el('div', 'st-account');
    wrap.setAttribute('data-st-account', '');

    var btn = el('button', 'st-account-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', t('nav.accountmenu', 'Account menu'));

    btn.appendChild(el('span', 'st-avatar', initial(account)));
    btn.appendChild(el('span', 'st-account-name', displayName(account)));
    btn.appendChild(buildCoin(account));

    var chev = icon(ICON.chevron);
    chev.classList.add('st-chevron');
    chev.setAttribute('width', '12');
    chev.setAttribute('height', '12');
    btn.appendChild(chev);

    var menu = buildMenu(account);
    wrap.appendChild(btn);
    wrap.appendChild(menu);

    function close() {
      state.open = false;
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }

    function open() {
      state.open = true;
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    }

    btn.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (state.open) close();
      else open();
    });

    document.addEventListener('click', function (event) {
      if (!state.open) return;
      if (wrap.contains(event.target)) return;
      close();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.open) {
        close();
        btn.focus();
      }
    });

    return wrap;
  }

  function buildMobile(account) {
    var row = el('a', 'st-mobile-account');
    row.href = root() + 'account.html';
    row.appendChild(el('span', 'st-avatar', initial(account)));

    var text = el('span', 'st-mobile-account-text');
    text.appendChild(el('strong', null, displayName(account)));
    text.appendChild(el('span', null, money(account.creditSatang)));
    row.appendChild(text);

    row.appendChild(icon(ICON.chevron));
    return row;
  }

  /* ------------------------------------------------------------ language switch */

  function buildLang() {
    var wrap = el('div', 'st-lang');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', t('nav.language', 'Language'));

    var current = window.FerI18n ? window.FerI18n.lang() : 'th';

    [['th', 'TH'], ['en', 'EN']].forEach(function (entry) {
      var btn = el('button', null, entry[1]);
      btn.type = 'button';
      btn.setAttribute('lang', entry[0]);
      btn.setAttribute('aria-pressed', String(current === entry[0]));
      btn.addEventListener('click', function () {
        if (!window.FerI18n) return;
        window.FerI18n.setLang(entry[0]);
      });
      wrap.appendChild(btn);
    });

    return wrap;
  }

  /* ------------------------------------------------------------ render */

  function render() {
    var actions = document.querySelector('.shop-topbar-actions');
    if (!actions) return;

    var existing = actions.querySelector('[data-st-account]');
    if (existing) existing.remove();
    var existingLang = actions.querySelector('.st-lang');
    if (existingLang) existingLang.remove();

    var mobileNav = document.getElementById('mobile-nav');
    var oldMobile = mobileNav && mobileNav.querySelector('.st-mobile-account');
    if (oldMobile) oldMobile.remove();

    var authLinks = document.querySelectorAll('[data-auth-link]');
    Array.prototype.forEach.call(authLinks, function (link) {
      if (state.account) {
        link.hidden = true;
        link.setAttribute('aria-hidden', 'true');
      } else {
        link.hidden = false;
        link.removeAttribute('aria-hidden');
        link.classList.remove('is-signed-in');
      }
    });

    if (state.account) {
      var chip = buildChip(state.account);
      var menuBtn = actions.querySelector('.shop-menu-btn');
      if (menuBtn) actions.insertBefore(chip, menuBtn);
      else actions.appendChild(chip);

      if (mobileNav) {
        var anchor = accountLink(mobileNav);
        var row = buildMobile(state.account);
        if (anchor && anchor.parentNode === mobileNav) mobileNav.insertBefore(row, anchor);
        else mobileNav.insertBefore(row, mobileNav.firstChild);
      }
    }

    var lang = buildLang();
    var menuButton = actions.querySelector('.shop-menu-btn');
    if (menuButton) actions.insertBefore(lang, menuButton);
    else actions.appendChild(lang);
  }

  /* ------------------------------------------------------------ boot */

  function boot() {
    render();
    load().then(function () {
      render();
    });
    document.addEventListener('fernode:langchange', render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.FerNav = {
    refresh: function () {
      return load().then(function () {
        render();
        return state.account;
      });
    },
    account: function () {
      return state.account;
    }
  };
})();
