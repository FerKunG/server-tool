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

  var DISCORD = 'M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.319 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029ZM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z';

  function brandIcon(path) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', path);
    svg.appendChild(p);
    return svg;
  }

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

  /* ------------------------------------------------------------ discord */

  function buildDiscord() {
    var link = el('a', 'st-discord');
    link.href = 'https://discord.gg/eEAHQgSZgK';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    var label = t('Join the FerNode Discord', 'Join the FerNode Discord');
    link.setAttribute('aria-label', label);
    link.title = label;
    link.appendChild(brandIcon(DISCORD));
    return link;
  }

  function buildMobileDiscord() {
    var link = el('a', 'st-mobile-discord');
    link.href = 'https://discord.gg/eEAHQgSZgK';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.appendChild(brandIcon(DISCORD));
    link.appendChild(el('span', null, t('Join the Discord', 'Join the Discord')));
    return link;
  }

  /* ------------------------------------------------------------ render */

  function render() {
    var actions = document.querySelector('.shop-topbar-actions');
    if (!actions) return;

    var existing = actions.querySelector('[data-st-account]');
    if (existing) existing.remove();
    var existingLang = actions.querySelector('.st-lang');
    if (existingLang) existingLang.remove();
    var existingDiscord = actions.querySelector('.st-discord');
    if (existingDiscord) existingDiscord.remove();

    var mobileNav = document.getElementById('mobile-nav');
    var oldMobile = mobileNav && mobileNav.querySelector('.st-mobile-account');
    if (oldMobile) oldMobile.remove();
    var oldMobileDiscord = mobileNav && mobileNav.querySelector('.st-mobile-discord');
    if (oldMobileDiscord) oldMobileDiscord.remove();
    var oldMobileLang = mobileNav && mobileNav.querySelector('.st-mobile-lang');
    if (oldMobileLang) oldMobileLang.remove();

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

    var cartButton = actions.querySelector('[data-cart-link]');
    var discord = buildDiscord();
    if (cartButton) actions.insertBefore(discord, cartButton);
    else actions.appendChild(discord);

    if (mobileNav) {
      mobileNav.appendChild(buildMobileDiscord());
      var mobileLang = buildLang();
      mobileLang.classList.add('st-mobile-lang');
      mobileNav.appendChild(mobileLang);
    }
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
