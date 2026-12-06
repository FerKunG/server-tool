/* ============================================================
   FerNode SMP cosmetics — shared storefront module
   ------------------------------------------------------------------
   One implementation, mounted by two pages:

     cosmetics.html   the cosmetics landing page
     products.html    the same grid inside the main shop, at
                      products.html?collection=cosmetics

   Markup contract (all inside a [data-cos] block):

     [data-cos-filters]  buttons with data-filter="all|hat|trail|prefix|join"
     [data-cos-balance]  the credit pill
     [data-cos-status]   the success / warning banner
     [data-cos-grid]     where the cards go

   Plus one buy dialog per page: [data-cos-dialog] with
   [data-cos-dialog-preview|title|meta|credit|error], [data-cos-username]
   and [data-cos-confirm] / [data-cos-confirm-label].

   Buying needs an account session cookie on the payments origin, so every
   request uses credentials: 'include'.
   ============================================================ */

(function () {
  'use strict';

  var API = (window.FERNODE_PAYMENTS_API || '').replace(/\/+$/, '');

  var SLOTS = {
    hat: { label: 'Hat', icon: '🎩' },
    trail: { label: 'Trail', icon: '✨' },
    aura: { label: 'Aura', icon: '🌀' },
    prefix: { label: 'Chat prefix', icon: '💬' },
    join: { label: 'Join message', icon: '🚪' }
  };

  function lang() {
    return window.FerI18n && window.FerI18n.lang() === 'th' ? 'th' : 'en';
  }

  function money(satang) {
    var amount = (Number(satang) || 0) / 100;
    var whole = Math.round(amount * 100) % 100 === 0;
    try {
      var text = amount.toLocaleString(lang() === 'th' ? 'th-TH' : 'en-US', {
        minimumFractionDigits: whole ? 0 : 2,
        maximumFractionDigits: 2
      });
      return '฿' + text;
    } catch (error) {
      return '฿' + (whole ? String(amount) : amount.toFixed(2));
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function idempotencyKey() {
    return 'game-' + Date.now() + '-' + Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2);
  }

  function errorMessage(body, status) {
    var code = body && body.error && body.error.code;
    if (code === 'INVALID_USERNAME') return 'That username is not valid. Use 3–16 letters, digits or underscores; Bedrock names may start with a dot.';
    if (code === 'INSUFFICIENT_CREDIT') return 'Not enough credit. Top up on your account page, then try again.';
    if (code === 'UNKNOWN_GAME_PRODUCT') return 'This cosmetic is no longer sold. Refresh the page.';
    if (code === 'GAME_DELIVERY_DISABLED') return 'In-game delivery is being configured. Please ask in Discord.';
    if (code === 'RATE_LIMITED') return 'Too many attempts. Wait a minute and try again.';
    if (status === 401) return 'Your session expired. Sign in again on the account page.';
    if (body && body.error && body.error.message) return body.error.message;
    return 'Purchase failed (' + status + '). Please try again.';
  }

  /**
   * Mounts the catalogue into one block. Returns false when the page has no
   * block, so a caller can include the script unconditionally.
   */
  function mount(block, dialog) {
    if (!block) return false;
    if (block.getAttribute('data-cos-mounted') === '1') return false;
    block.setAttribute('data-cos-mounted', '1');

    var grid = block.querySelector('[data-cos-grid]');
    var statusBox = block.querySelector('[data-cos-status]');
    var balanceBox = block.querySelector('[data-cos-balance]');
    var filterButtons = block.querySelectorAll('[data-cos-filters] button');

    var dialogPreview = dialog && dialog.querySelector('[data-cos-dialog-preview]');
    var dialogTitle = dialog && dialog.querySelector('[data-cos-dialog-title]');
    var dialogMeta = dialog && dialog.querySelector('[data-cos-dialog-meta]');
    var dialogCredit = dialog && dialog.querySelector('[data-cos-dialog-credit]');
    var dialogError = dialog && dialog.querySelector('[data-cos-dialog-error]');
    var usernameInput = dialog && dialog.querySelector('[data-cos-username]');
    var confirmButton = dialog && dialog.querySelector('[data-cos-confirm]');
    var confirmLabel = dialog && dialog.querySelector('[data-cos-confirm-label]');

    var products = [];
    var account = null;
    var filter = 'all';
    var current = null;

    function setStatus(message, warn) {
      if (!statusBox) return;
      if (!message) {
        statusBox.hidden = true;
        statusBox.textContent = '';
        return;
      }
      statusBox.hidden = false;
      statusBox.textContent = message;
      statusBox.classList.toggle('is-warn', Boolean(warn));
    }

    function renderBalance() {
      if (!balanceBox) return;
      if (!API) {
        balanceBox.textContent = 'Store offline';
        return;
      }
      if (!account) {
        balanceBox.textContent = 'Sign in to buy';
        return;
      }
      balanceBox.textContent = 'Credit ' + money(account.creditSatang);
    }

    function buyButton(product) {
      var button = el('button', 'cos-buy');
      button.type = 'button';
      if (!API) {
        button.disabled = true;
        button.textContent = 'Store offline';
        return button;
      }
      if (!account) {
        button.textContent = 'Sign in to buy';
        button.addEventListener('click', function () {
          window.location.href = 'account.html';
        });
        return button;
      }
      var affordable = Number(account.creditSatang) >= product.amountSatang;
      button.textContent = affordable
        ? 'Buy ' + money(product.amountSatang)
        : 'Need ' + money(product.amountSatang - account.creditSatang) + ' more';
      if (!affordable) {
        button.classList.add('is-short');
        button.addEventListener('click', function () {
          window.location.href = 'account.html';
        });
        return button;
      }
      button.addEventListener('click', function () {
        openDialog(product);
      });
      return button;
    }

    function card(product) {
      var article = el('article', 'cos-card');

      var preview = el('span', 'cos-card-preview', product.preview || (SLOTS[product.slot] || {}).icon || '✦');
      preview.setAttribute('aria-hidden', 'true');
      article.appendChild(preview);

      var slot = el('span', 'cos-slot cos-slot-' + product.slot, (SLOTS[product.slot] || {}).label || product.slot);
      article.appendChild(slot);

      article.appendChild(el('h3', null, product.name));
      article.appendChild(el('p', 'cos-card-desc', product.description));

      var foot = el('div', 'cos-card-foot');
      foot.appendChild(el('span', 'cos-price', money(product.amountSatang)));
      foot.appendChild(buyButton(product));
      article.appendChild(foot);

      return article;
    }

    function render() {
      if (!grid) return;
      grid.replaceChildren();
      var shown = products.filter(function (product) {
        return filter === 'all' || product.slot === filter;
      });
      if (!shown.length) {
        grid.appendChild(el('p', 'cos-loading', 'No cosmetics in this category yet.'));
      } else {
        shown.forEach(function (product) {
          grid.appendChild(card(product));
        });
      }
      if (window.FerI18n && typeof window.FerI18n.refresh === 'function') window.FerI18n.refresh();
    }

    function openDialog(product) {
      if (!dialog) return;
      current = product;
      var slot = SLOTS[product.slot] || { label: product.slot, icon: '✦' };
      if (dialogPreview) dialogPreview.textContent = product.preview || slot.icon;
      if (dialogTitle) dialogTitle.textContent = product.name;
      if (dialogMeta) dialogMeta.textContent = slot.label + ' · ' + money(product.amountSatang);
      if (dialogCredit) {
        dialogCredit.textContent =
          'Your credit: ' + money(account.creditSatang) +
          ' · after purchase: ' + money(Math.max(0, account.creditSatang - product.amountSatang));
      }
      if (dialogError) {
        dialogError.hidden = true;
        dialogError.textContent = '';
      }
      if (confirmButton) confirmButton.disabled = false;
      if (confirmLabel) confirmLabel.textContent = 'Pay ' + money(product.amountSatang) + ' with credit';
      if (usernameInput) {
        try {
          var saved = window.localStorage.getItem('fernode.mcname');
          if (saved) usernameInput.value = saved;
        } catch (error) {
          /* private mode */
        }
      }
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      if (usernameInput) usernameInput.focus();
    }

    function closeDialog() {
      if (!dialog) return;
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      current = null;
    }

    function purchase() {
      if (!current || !account || !usernameInput) return;
      var username = usernameInput.value.trim();
      if (!/^\.?[A-Za-z0-9_]{3,16}$/.test(username)) {
        if (dialogError) {
          dialogError.textContent = 'Enter a valid Minecraft username. Bedrock names start with a dot.';
          dialogError.hidden = false;
        }
        usernameInput.focus();
        return;
      }

      var bought = current;
      if (confirmButton) confirmButton.disabled = true;
      if (confirmLabel) confirmLabel.textContent = 'Buying…';
      if (dialogError) dialogError.hidden = true;

      fetch(API + '/api/account/game/purchase', {
        method: 'POST',
        credentials: 'include',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          'idempotency-key': idempotencyKey()
        },
        body: JSON.stringify({ product: bought.code, username: username })
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (body) {
            if (!response.ok) throw { body: body, status: response.status };
            return body;
          });
        })
        .then(function (result) {
          account.creditSatang = Number(result.creditSatang) || 0;
          try { window.localStorage.setItem('fernode.mcname', username); } catch (error) { /* private mode */ }
          renderBalance();
          render();
          closeDialog();
          setStatus(
            'Bought! ' + bought.name + ' is queued for ' + username +
            '. It arrives in-game within about 30 seconds — run /cosmetics to equip it.',
            false
          );
          if (statusBox && statusBox.scrollIntoView) {
            statusBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        })
        .catch(function (error) {
          if (dialogError) {
            dialogError.textContent = errorMessage(error.body, error.status);
            dialogError.hidden = false;
          }
          if (confirmButton) confirmButton.disabled = false;
          if (confirmLabel) confirmLabel.textContent = 'Pay ' + money(bought.amountSatang) + ' with credit';
        });
    }

    if (dialog) {
      var form = dialog.querySelector('form');
      if (form) {
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          if (event.submitter && event.submitter.value === 'cancel') {
            closeDialog();
            return;
          }
          purchase();
        });
      }
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) closeDialog();
      });
    }

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        filter = button.getAttribute('data-filter') || 'all';
        filterButtons.forEach(function (other) {
          other.classList.toggle('is-active', other === button);
        });
        render();
      });
    });

    document.addEventListener('fernode:langchange', function () {
      renderBalance();
      render();
    });

    if (!API) {
      setStatus('Online buying is offline right now. You can still buy cosmetics in-game with /cosmetics.', true);
      renderBalance();
      render();
      return true;
    }

    Promise.all([
      fetch(API + '/api/game/products', { credentials: 'include' }).then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok) throw new Error('catalogue');
          return body;
        });
      }),
      fetch(API + '/api/auth/me', { credentials: 'include' })
        .then(function (response) { return response.json(); })
        .catch(function () { return { account: null }; })
    ])
      .then(function (results) {
        var catalogue = results[0] || {};
        account = results[1] ? results[1].account : null;
        products = Array.isArray(catalogue.products) ? catalogue.products : [];
        renderBalance();
        if (catalogue.delivery === 'disabled') {
          setStatus('In-game delivery is being configured. Please check back soon or ask in Discord.', true);
        }
        render();
      })
      .catch(function () {
        setStatus('Could not load the cosmetics catalogue. Check your connection and refresh.', true);
        renderBalance();
        if (grid) grid.replaceChildren();
      });

    return true;
  }

  /**
   * Mounts every visible [data-cos] block on the page. A block that a page
   * reveals later (products.html?collection=cosmetics) is mounted by that page
   * instead, so nothing is fetched for a grid the visitor never opens.
   */
  function autoMount() {
    var dialog = document.querySelector('[data-cos-dialog]');
    var blocks = document.querySelectorAll('[data-cos]');
    for (var i = 0; i < blocks.length; i += 1) {
      if (blocks[i].closest('[hidden]')) continue;
      mount(blocks[i], dialog);
    }
  }

  window.FerCosmetics = { mount: mount, autoMount: autoMount, money: money };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
}());
