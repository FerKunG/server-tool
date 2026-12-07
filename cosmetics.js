/* ============================================================
   FerNode SMP store grid — shared storefront module
   ------------------------------------------------------------------
   One implementation, mounted by three views:

     cosmetics.html   the cosmetics landing page
     products.html    the cosmetics grid inside the main shop, at
                      products.html?collection=cosmetics
     products.html    the crate-key grid, at
                      products.html?collection=keys

   Markup contract (all inside a [data-cos] block):

     data-cos-kind       COSMETIC (default) or CRATE_KEY
     [data-cos-filters]  buttons with data-filter="all|hat|trail|aura|
                         prefix|join" for cosmetics, "all|mystery|legend"
                         for keys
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
    hat: { en: 'Hat', th: 'หมวก', icon: '🎩' },
    trail: { en: 'Trail', th: 'เทรล', icon: '✨' },
    aura: { en: 'Aura', th: 'ออร่า', icon: '🌀' },
    prefix: { en: 'Chat prefix', th: 'คำนำหน้าแชท', icon: '💬' },
    join: { en: 'Join message', th: 'ข้อความเข้า', icon: '🚪' }
  };

  var CRATES = {
    mystery: { en: 'Mystery crate', th: 'กล่องสุ่ม FerNode', icon: '🎁' },
    legend: { en: 'Legend crate', th: 'กล่องตำนาน', icon: '🏆' }
  };

  function lang() {
    return window.FerI18n && window.FerI18n.lang() === 'th' ? 'th' : 'en';
  }

  function pick(en, th) {
    return lang() === 'th' ? th : en;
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

  /** Human label for a product: its cosmetic slot or its crate. */
  function group(product) {
    if (product.kind === 'CRATE_KEY') {
      return CRATES[product.crate] || { en: 'Crate key', th: 'กุญแจกล่อง', icon: '🗝️' };
    }
    return SLOTS[product.slot] || { en: product.slot, th: product.slot, icon: '✦' };
  }

  function errorMessage(body, status) {
    var code = body && body.error && body.error.code;
    if (code === 'INVALID_USERNAME') {
      return pick(
        'That username is not valid. Use 3–16 letters, digits or underscores; Bedrock names may start with a dot.',
        'ชื่อผู้ใช้ไม่ถูกต้อง ใช้ตัวอักษร ตัวเลข หรือ _ ยาว 3–16 ตัว และชื่อ Bedrock อาจมีจุดนำหน้าได้'
      );
    }
    if (code === 'INSUFFICIENT_CREDIT') {
      return pick(
        'Not enough credit. Top up on your account page, then try again.',
        'เครดิตไม่พอ เติมเครดิตในหน้าบัญชีแล้วลองใหม่'
      );
    }
    if (code === 'UNKNOWN_GAME_PRODUCT') {
      return pick('This item is no longer sold. Refresh the page.', 'สินค้านี้เลิกขายแล้ว กรุณารีเฟรชหน้า');
    }
    if (code === 'GAME_DELIVERY_DISABLED') {
      return pick(
        'In-game delivery is being configured. Please ask in Discord.',
        'กำลังตั้งค่าระบบส่งของเข้าเกม กรุณาสอบถามใน Discord'
      );
    }
    if (code === 'RATE_LIMITED') {
      return pick('Too many attempts. Wait a minute and try again.', 'พยายามหลายครั้งเกินไป รอสักครู่แล้วลองใหม่');
    }
    if (status === 401) {
      return pick(
        'Your session expired. Sign in again on the account page.',
        'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่ในหน้าบัญชี'
      );
    }
    if (body && body.error && body.error.message) return body.error.message;
    return pick('Purchase failed. Please try again.', 'ซื้อไม่สำเร็จ กรุณาลองใหม่') + ' (' + status + ')';
  }

  /**
   * Mounts the catalogue into one block. Returns false when the page has no
   * block, so a caller can include the script unconditionally.
   */
  function mount(block, dialog) {
    if (!block) return false;
    if (block.getAttribute('data-cos-mounted') === '1') return false;
    block.setAttribute('data-cos-mounted', '1');

    var kind = block.getAttribute('data-cos-kind') || 'COSMETIC';
    var isKeys = kind === 'CRATE_KEY';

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
        balanceBox.textContent = pick('Store offline', 'ร้านออฟไลน์');
        return;
      }
      if (!account) {
        balanceBox.textContent = pick('Sign in to buy', 'เข้าสู่ระบบเพื่อซื้อ');
        return;
      }
      balanceBox.textContent = pick('Credit ', 'เครดิต ') + money(account.creditSatang);
    }

    function buyButton(product) {
      var button = el('button', 'cos-buy');
      button.type = 'button';
      if (!API) {
        button.disabled = true;
        button.textContent = pick('Store offline', 'ร้านออฟไลน์');
        return button;
      }
      if (!account) {
        button.textContent = pick('Sign in to buy', 'เข้าสู่ระบบเพื่อซื้อ');
        button.addEventListener('click', function () {
          window.location.href = 'account.html';
        });
        return button;
      }
      var affordable = Number(account.creditSatang) >= product.amountSatang;
      button.textContent = affordable
        ? pick('Buy ', 'ซื้อ ') + money(product.amountSatang)
        : pick('Need ', 'ต้องใช้ ') + money(product.amountSatang - account.creditSatang) + pick(' more', ' เพิ่ม');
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

      var groupInfo = group(product);
      var preview = el('span', 'cos-card-preview', product.preview || groupInfo.icon || '✦');
      preview.setAttribute('aria-hidden', 'true');
      article.appendChild(preview);

      var chip = el('span', 'cos-slot ' + (isKeys ? 'cos-slot-key' : 'cos-slot-' + product.slot), pick(groupInfo.en, groupInfo.th));
      article.appendChild(chip);

      article.appendChild(el('h3', null, product.name));
      article.appendChild(el('p', 'cos-card-desc', product.description));

      var foot = el('div', 'cos-card-foot');
      foot.appendChild(el('span', 'cos-price', money(product.amountSatang)));
      foot.appendChild(buyButton(product));
      article.appendChild(foot);

      return article;
    }

    function matchesFilter(product) {
      if (filter === 'all') return true;
      if (isKeys) return product.crate === filter;
      return product.slot === filter;
    }

    function render() {
      if (!grid) return;
      grid.replaceChildren();
      var shown = products.filter(matchesFilter);
      if (!shown.length) {
        grid.appendChild(el('p', 'cos-loading', pick('No items in this category yet.', 'ยังไม่มีสินค้าในหมวดนี้')));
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
      var groupInfo = group(product);
      if (dialogPreview) dialogPreview.textContent = product.preview || groupInfo.icon;
      if (dialogTitle) dialogTitle.textContent = product.name;
      if (dialogMeta) dialogMeta.textContent = pick(groupInfo.en, groupInfo.th) + ' · ' + money(product.amountSatang);
      if (dialogCredit) {
        dialogCredit.textContent =
          pick('Your credit: ', 'เครดิตของคุณ: ') + money(account.creditSatang) +
          pick(' · after purchase: ', ' · หลังซื้อ: ') + money(Math.max(0, account.creditSatang - product.amountSatang));
      }
      if (dialogError) {
        dialogError.hidden = true;
        dialogError.textContent = '';
      }
      if (confirmButton) confirmButton.disabled = false;
      if (confirmLabel) {
        confirmLabel.textContent = pick('Pay ', 'จ่าย ') + money(product.amountSatang) + pick(' with credit', ' ด้วยเครดิต');
      }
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

    function successMessage(product, username) {
      if (product.kind === 'CRATE_KEY') {
        return pick(
          'Bought! ' + product.name + ' is queued for ' + username +
            '. The keys arrive in-game within about 30 seconds — open them with /crate.',
          'ซื้อแล้ว! ' + product.name + ' ของ ' + username +
            ' กำลังเข้าคิว ส่งเข้าเกมภายในประมาณ 30 วินาที เปิดด้วย /crate'
        );
      }
      return pick(
        'Bought! ' + product.name + ' is queued for ' + username +
          '. It arrives in-game within about 30 seconds — run /cosmetics to equip it.',
        'ซื้อแล้ว! ' + product.name + ' ของ ' + username +
          ' กำลังเข้าคิว ส่งเข้าเกมภายในประมาณ 30 วินาที สวมใส่ด้วย /cosmetics'
      );
    }

    function purchase() {
      if (!current || !account || !usernameInput) return;
      var username = usernameInput.value.trim();
      if (!/^\.?[A-Za-z0-9_]{3,16}$/.test(username)) {
        if (dialogError) {
          dialogError.textContent = pick(
            'Enter a valid Minecraft username. Bedrock names start with a dot.',
            'กรอกชื่อ Minecraft ให้ถูกต้อง ชื่อ Bedrock จะมีจุดนำหน้า'
          );
          dialogError.hidden = false;
        }
        usernameInput.focus();
        return;
      }

      var bought = current;
      if (confirmButton) confirmButton.disabled = true;
      if (confirmLabel) confirmLabel.textContent = pick('Buying…', 'กำลังซื้อ…');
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
          setStatus(successMessage(bought, username), false);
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
          if (confirmLabel) {
            confirmLabel.textContent = pick('Pay ', 'จ่าย ') + money(bought.amountSatang) + pick(' with credit', ' ด้วยเครดิต');
          }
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
      setStatus(
        isKeys
          ? pick(
              'Online buying is offline right now. You can still buy keys in-game with /crate buy.',
              'ระบบซื้อออนไลน์ปิดอยู่ชั่วคราว คุณยังซื้อกุญแจในเกมด้วย /crate buy ได้'
            )
          : pick(
              'Online buying is offline right now. You can still buy cosmetics in-game with /cosmetics.',
              'ระบบซื้อออนไลน์ปิดอยู่ชั่วคราว คุณยังซื้อคอสเมติกในเกมด้วย /cosmetics ได้'
            ),
        true
      );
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
        var all = Array.isArray(catalogue.products) ? catalogue.products : [];
        products = all.filter(function (product) {
          return (product.kind || 'COSMETIC') === kind;
        });
        renderBalance();
        if (catalogue.delivery === 'disabled') {
          setStatus(
            pick(
              'In-game delivery is being configured. Please check back soon or ask in Discord.',
              'กำลังตั้งค่าระบบส่งของเข้าเกม กรุณากลับมาใหม่ภายหลังหรือสอบถามใน Discord'
            ),
            true
          );
        }
        render();
      })
      .catch(function () {
        setStatus(
          isKeys
            ? pick(
                'Could not load the keys catalogue. Check your connection and refresh.',
                'โหลดรายการกุญแจไม่ได้ กรุณาตรวจการเชื่อมต่อแล้วรีเฟรช'
              )
            : pick(
                'Could not load the cosmetics catalogue. Check your connection and refresh.',
                'โหลดรายการคอสเมติกไม่ได้ กรุณาตรวจการเชื่อมต่อแล้วรีเฟรช'
              ),
          true
        );
        renderBalance();
        if (grid) grid.replaceChildren();
      });

    return true;
  }

  /**
   * Mounts every visible [data-cos] block on the page. A block that a page
   * reveals later (products.html?collection=...) is mounted by that page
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
