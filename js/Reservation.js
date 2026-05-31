/* reservation.js — reservation modal with PayPal Orders API integration */

const PRICES = { 1: '1.00', 2: '2.00' };

let _days            = 1;
let _payMethod       = 'cash';
let _payInfo         = null;   /* { client_id } from api/payment-info.php */
let _transactionId   = null;   /* set after a successful PayPal capture */
let _buttonsRendered = false;


/* ── Open modal ─────────────────────────────────────────── */

function openReservationModal(space = null) {
  const existing = document.getElementById('res-modal');
  if (existing) existing.remove();
  closeSpaceDetail();

  fetch('api/spaces.php')
    .then(r => r.json())
    .then(spaces => {
      const free = spaces.filter(s => s.status === 'free');
      if (free.length === 0) { alert('No free spaces available right now.'); return; }

      const options = free.map(s =>
        `<option value="${s.id}" ${space && s.id == space.id ? 'selected' : ''}>
           ${s.label} — ${s.type}
         </option>`
      ).join('');

      const modal = document.createElement('div');
      modal.id        = 'res-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-box">
          <div class="modal-title">New Reservation</div>
          <div class="modal-sub">Select a space, duration, and how you will pay</div>

          <div class="form-stack">

            <div class="form-group">
              <label>Space</label>
              <select id="r-space" class="form-input">${options}</select>
            </div>

            <div class="form-group">
              <label>Customer name</label>
              <input id="r-name" type="text" class="form-input" placeholder="Full name">
            </div>

            <div class="form-group">
              <label>Plate number</label>
              <input id="r-plate" type="text" class="form-input" placeholder="AB 123 CD">
            </div>

            <div class="form-group">
              <label>Duration</label>
              <div class="toggle-group">
                <div class="toggle-btn active" data-days="1" onclick="selectDuration(this)">
                  <span class="tb-main">1 Day</span>
                  <span class="tb-sub">$1.00</span>
                </div>
                <div class="toggle-btn" data-days="2" onclick="selectDuration(this)">
                  <span class="tb-main">2 Days</span>
                  <span class="tb-sub">$2.00</span>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label>Payment method</label>
              <div class="toggle-group">
                <div class="toggle-btn active" data-method="cash"   onclick="selectPayMethod(this)">Cash</div>
                <div class="toggle-btn"        data-method="paypal" onclick="selectPayMethod(this)">PayPal</div>
              </div>
            </div>

            <!-- Cash section -->
            <div id="pay-cash-info" class="pay-note">
              Pay <strong class="r-amount">$1.00</strong> in cash on arrival at the lot.
            </div>

            <!-- PayPal section -->
            <div id="pay-paypal-section" style="display:none">
              <div class="pay-note" style="margin-bottom:10px">
                Pay <strong class="r-amount">$1.00</strong> securely via PayPal.
                Your reservation is confirmed automatically after payment.
              </div>
              <div id="paypal-btn-container"></div>
              <div id="paypal-status" class="pay-note" style="display:none"></div>
            </div>

            <label class="check-label">
              <input type="checkbox" id="r-occupied">
              Vehicle already parked (mark as occupied)
            </label>

          </div>

          <div class="form-error" id="r-error"></div>

          <div class="modal-actions">
            <button id="r-confirm-btn" class="btn-primary" onclick="submitReservation()">
              Confirm — Pay <span class="r-amount">$1.00</span> on arrival
            </button>
            <button class="btn-secondary" onclick="document.getElementById('res-modal').remove()">
              Cancel
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      _days = 1; _payMethod = 'cash'; _transactionId = null; _buttonsRendered = false;

      _loadPaymentInfo();
    });
}


/* ── Fetch payment info (client_id) from server ─────────── */

function _loadPaymentInfo() {
  if (_payInfo) return;
  fetch('api/payment-info.php')
    .then(r => r.json())
    .then(data => { _payInfo = data; })
    .catch(() => {});
}


/* ── Toggle helpers ─────────────────────────────────────── */

function selectDuration(btn) {
  btn.closest('.toggle-group').querySelectorAll('.toggle-btn')
     .forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  _days = parseInt(btn.dataset.days);

  /* If duration changes after PayPal was rendered, re-render with new amount */
  if (_payMethod === 'paypal') {
    _transactionId   = null;
    _buttonsRendered = false;
    _renderPayPalButtons();
  }

  _updateAmounts();
}

function selectPayMethod(btn) {
  btn.closest('.toggle-group').querySelectorAll('.toggle-btn')
     .forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  _payMethod = btn.dataset.method;
  _updatePaySections();
}


/* ── UI update helpers ──────────────────────────────────── */

function _updateAmounts() {
  const price = '$' + PRICES[_days];
  document.querySelectorAll('.r-amount').forEach(el => el.textContent = price);
  _updateConfirmBtn();
}

function _updatePaySections() {
  const isCash = _payMethod === 'cash';
  document.getElementById('pay-cash-info').style.display      = isCash ? 'block' : 'none';
  document.getElementById('pay-paypal-section').style.display = isCash ? 'none'  : 'block';
  if (!isCash) _renderPayPalButtons();
  _updateConfirmBtn();
}

function _updateConfirmBtn() {
  const btn = document.getElementById('r-confirm-btn');
  if (!btn) return;
  const price = '$' + PRICES[_days];

  if (_payMethod === 'cash') {
    btn.textContent = `Confirm — Pay ${price} on arrival`;
    btn.disabled    = false;
    btn.style.display = 'block';
  } else {
    /* PayPal button IS the confirm action — hide this button */
    btn.style.display = 'none';
  }
}


/* ── PayPal SDK + button rendering ──────────────────────── */

function _renderPayPalButtons() {
  if (_buttonsRendered) return;

  const container = document.getElementById('paypal-btn-container');
  if (!container) return;
  container.innerHTML = '<div class="pay-note">Loading PayPal…</div>';

  /* Fetch client_id if not yet loaded */
  const render = () => {
    if (!_payInfo || !_payInfo.client_id) {
      fetch('api/payment-info.php')
        .then(r => r.json())
        .then(data => { _payInfo = data; render(); })
        .catch(() => {
          container.innerHTML = '<div class="pay-note" style="color:red">Could not load PayPal configuration.</div>';
        });
      return;
    }

    _loadPayPalSDK(_payInfo.client_id)
      .then(() => {
        container.innerHTML = '';

        paypal.Buttons({

          createOrder() {
            const name  = document.getElementById('r-name').value.trim();
            const plate = document.getElementById('r-plate').value.trim();
            const errEl = document.getElementById('r-error');

            if (!name || !plate) {
              errEl.textContent   = 'Please fill in your name and plate number before paying.';
              errEl.style.display = 'block';
              return Promise.reject(new Error('missing_fields'));
            }
            errEl.style.display = 'none';

            return fetch('api/paypal-create.php', {
              method:  'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body:    'amount=' + PRICES[_days],
            })
            .then(r => r.json())
            .then(data => {
              if (data.error) throw new Error(data.error);
              return data.id;
            });
          },

          onApprove(data) {
            const status = document.getElementById('paypal-status');
            status.textContent    = 'Capturing payment…';
            status.style.display  = 'block';
            status.style.color    = '';

            return fetch('api/paypal-capture.php', {
              method:  'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body:    'order_id=' + encodeURIComponent(data.orderID),
            })
            .then(r => r.json())
            .then(result => {
              if (result.error) throw new Error(result.error);
              _transactionId = result.transaction_id;
              status.textContent = 'Payment confirmed! Saving your reservation…';
              submitReservation();
            })
            .catch(err => {
              status.textContent   = 'Payment capture failed: ' + err.message;
              status.style.color   = 'red';
            });
          },

          onCancel() {
            const status = document.getElementById('paypal-status');
            status.textContent   = 'Payment cancelled. Try again when ready.';
            status.style.display = 'block';
            status.style.color   = '';
          },

          onError(err) {
            const status = document.getElementById('paypal-status');
            status.textContent   = 'PayPal error. Please try again.';
            status.style.display = 'block';
            status.style.color   = 'red';
            console.error('PayPal error:', err);
          },

        }).render('#paypal-btn-container');

        _buttonsRendered = true;
      })
      .catch(() => {
        container.innerHTML = '<div class="pay-note" style="color:red">Could not load PayPal. Check your internet connection.</div>';
      });
  };

  render();
}

function _loadPayPalSDK(clientId) {
  return new Promise((resolve, reject) => {
    if (window.paypal) { resolve(); return; }
    const script   = document.createElement('script');
    script.src     = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD`;
    script.onload  = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}


/* ── Submit reservation ─────────────────────────────────── */

function submitReservation() {
  const spaceId  = document.getElementById('r-space').value;
  const name     = document.getElementById('r-name').value.trim();
  const plate    = document.getElementById('r-plate').value.trim();
  const occupied = document.getElementById('r-occupied').checked;
  const errEl    = document.getElementById('r-error');

  errEl.style.display = 'none';

  if (!name || !plate) {
    errEl.textContent   = 'Please fill in your name and plate number.';
    errEl.style.display = 'block';
    return;
  }

  if (_payMethod === 'paypal' && !_transactionId) {
    errEl.textContent   = 'Please complete your PayPal payment first.';
    errEl.style.display = 'block';
    return;
  }

  const body = `space_id=${spaceId}` +
               `&customer_name=${encodeURIComponent(name)}` +
               `&plate_number=${encodeURIComponent(plate)}` +
               `&duration_days=${_days}` +
               `&payment_method=${encodeURIComponent(_payMethod)}` +
               `&transaction_id=${encodeURIComponent(_transactionId || '')}` +
               `&set_occupied=${occupied}`;

  fetch('api/reserve.php', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      document.getElementById('res-modal').remove();
      loadSpaces();
      loadActivity();
    } else {
      errEl.textContent   = data.error || 'Something went wrong.';
      errEl.style.display = 'block';
    }
  })
  .catch(() => {
    errEl.textContent   = 'Network error. Please try again.';
    errEl.style.display = 'block';
  });
}
