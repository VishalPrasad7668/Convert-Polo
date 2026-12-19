document.addEventListener('DOMContentLoaded', function () {
  const section = document.querySelector('[data-ctl]');
  if (!section) return;

  const addBtn = section.querySelector('[data-ctl-add]');
  const totalEl = section.querySelector('[data-ctl-total]');
  const msgEl = section.querySelector('[data-ctl-message]');
  const cards = section.querySelectorAll('[data-ctl-card]');
  const moneyFormat = section.dataset.moneyFormat;

  function formatMoney(cents) {
    return moneyFormat.replace(/\{\{.*?\}\}/, (cents / 100).toFixed(2));
  }

  function getVariant(card) {
    const variants = JSON.parse(card.querySelector('[data-ctl-variants]').textContent);
    const selects = card.querySelectorAll('[data-ctl-option]');
    if (!selects.length) return variants[0];

    const chosen = Array.from(selects).map(function (s) { return s.value; });
    return variants.find(function (v) {
      return v.options.every(function (opt, i) { return opt === chosen[i]; });
    });
  }

  function updateTotal() {
    let total = 0;
    let count = 0;

    cards.forEach(function (card) {
      const check = card.querySelector('[data-ctl-check]');
      const variant = getVariant(card);
      if (check.checked && variant && variant.available) {
        total += variant.price;
        count++;
      }
    });

    totalEl.textContent = formatMoney(total);
    addBtn.disabled = count === 0;
  }

  function updateCard(card) {
    const variant = getVariant(card);
    const available = Boolean(variant && variant.available);
    const check = card.querySelector('[data-ctl-check]');
    const priceEl = card.querySelector('[data-ctl-price]');
    const compareEl = card.querySelector('[data-ctl-compare]');
    const statusEl = card.querySelector('[data-ctl-status]');
    const imgEl = card.querySelector('[data-ctl-img]');

    if (variant) {
      priceEl.textContent = formatMoney(variant.price);
      compareEl.hidden = !(variant.compare > variant.price);
      if (!compareEl.hidden) compareEl.textContent = formatMoney(variant.compare);
      if (imgEl && variant.img) imgEl.src = variant.img;
    }

    card.classList.toggle('is-unavailable', !available);
    statusEl.hidden = available;
    check.disabled = !available;
    check.checked = available;
    updateTotal();
  }

  cards.forEach(function (card) {
    card.querySelectorAll('[data-ctl-option]').forEach(function (select) {
      select.addEventListener('change', function () {
        updateCard(card);
      });
    });

    card.querySelector('[data-ctl-check]').addEventListener('change', updateTotal);
  });

  addBtn.addEventListener('click', function () {
    const items = [];
    cards.forEach(function (card) {
      const check = card.querySelector('[data-ctl-check]');
      const variant = getVariant(card);
      if (check.checked && variant && variant.available) {
        items.push({ id: variant.id, quantity: 1 });
      }
    });

    if (!items.length) return;

    addBtn.disabled = true;
    msgEl.hidden = true;
    msgEl.classList.remove('is-error');

    const cartDrawer = document.querySelector('cart-drawer, cart-notification');
    const payload = { items: items };
    if (cartDrawer && cartDrawer.getSectionsToRender) {
      payload.sections = cartDrawer.getSectionsToRender().map(function (s) { return s.id; }).join(',');
      payload.sections_url = window.location.pathname;
    }

    fetch(section.dataset.addUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.description || section.dataset.errorText);
          return data;
        });
      })
      .then(function (data) {
        try {
          if (cartDrawer && cartDrawer.renderContents) {
            cartDrawer.classList.remove('is-empty');
            if (!data.key && data.items && data.items[0]) data.key = data.items[0].key;
            cartDrawer.renderContents(data);
          }
        } catch (e) {}
        msgEl.textContent = section.dataset.successText;
        msgEl.hidden = false;
      })
      .catch(function (err) {
        msgEl.textContent = err.message || section.dataset.errorText;
        msgEl.classList.add('is-error');
        msgEl.hidden = false;
      })
      .finally(updateTotal);
  });

  updateTotal();
});