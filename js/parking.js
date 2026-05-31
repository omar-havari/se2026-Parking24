/* parking.js — renders the parking grid, updates stats, handles the
   space detail popup, and loads the activity feed */


/* ── Grid rendering ─────────────────────────────────────── */

/* Build all space cells from the array returned by api/spaces.php */
function renderGrid(spaces) {
  const grid = document.getElementById('parking-grid');
  grid.innerHTML = '';
  let free = 0, occ = 0, res = 0;

  spaces.forEach((s, idx) => {
    /* Insert an aisle label row after every 10 spaces */
    if (idx > 0 && idx % 10 === 0) {
      const aisle = document.createElement('div');
      aisle.className   = 'aisle';
      aisle.textContent = '— aisle —';
      grid.appendChild(aisle);
    }

    const el = document.createElement('div');
    el.className = 'space ' + s.status;
    el.innerHTML = `
      <span class="snum">${s.label}</span>
      <span class="stype">${s.type !== 'Standard' ? s.type.charAt(0) : ''}</span>
    `;
    el.addEventListener('click', (e) => showSpaceDetail(s, e));
    grid.appendChild(el);

    if      (s.status === 'free')     free++;
    else if (s.status === 'occupied') occ++;
    else                              res++;
  });

  /* Sync the four stat counters in the stats bar */
  document.getElementById('stat-free').textContent   = free;
  document.getElementById('stat-occ').textContent    = occ;
  document.getElementById('stat-res').textContent    = res;
  document.getElementById('avail-badge').textContent = free + ' available';
}

/* Fetch spaces from the API and re-render */
function loadSpaces() {
  fetch('api/spaces.php')
    .then(r => r.json())
    .then(data => renderGrid(data))
    .catch(err => console.error('Could not load spaces:', err));
}


/* ── Activity feed ──────────────────────────────────────── */

/* Fetch the 6 most recent events from api/activity.php */
function loadActivity() {
  fetch('api/activity.php')
    .then(r => r.json())
    .then(logs => {
      const list = document.getElementById('activity-list');
      list.innerHTML = '';

      logs.forEach(log => {
        /* Map the event_type from the DB to a CSS dot class and label */
        const dotClass = log.event_type === 'entry'    ? 'act-in'
                       : log.event_type === 'exit'     ? 'act-out'
                       :                                 'act-res';
        const label    = log.event_type === 'entry'    ? 'Vehicle entered'
                       : log.event_type === 'exit'     ? 'Vehicle exited'
                       :                                 'Reserved';

        const li = document.createElement('li');
        li.className = 'activity-item';
        li.innerHTML = `
          <div class="act-dot ${dotClass}"></div>
          <div class="act-text"><strong>${log.label}</strong> — ${label}</div>
          <span class="act-time">${timeAgo(log.created_at)}</span>
        `;
        list.appendChild(li);
      });
    })
    .catch(() => {
      /* Leave the placeholder text if the API is unreachable */
    });
}

/* Convert a MySQL datetime string to a human-readable relative time */
function timeAgo(datetimeStr) {
  const diff = Math.floor((Date.now() - new Date(datetimeStr)) / 60000);
  if (diff < 1)  return 'just now';
  if (diff < 60) return diff + ' min ago';
  return Math.floor(diff / 60) + ' hr ago';
}


/* ── Space detail popup ─────────────────────────────────── */

let _selectedEl = null;

function showSpaceDetail(space, e) {
  if (_selectedEl) _selectedEl.classList.remove('selected');
  _selectedEl = e.currentTarget;
  _selectedEl.classList.add('selected');

  document.getElementById('sp-title').textContent  = space.label;
  document.getElementById('sp-status').textContent = cap(space.status);
  document.getElementById('sp-type').textContent   = space.type;

  /* Button action depends on the space status */
  const btn = document.getElementById('sp-btn');
  if (space.status === 'free') {
    btn.textContent = 'Reserve this space';
    btn.className   = 'btn-primary';
    btn.onclick     = () => openReservationModal(space);
  } else {
    btn.textContent = 'Close';
    btn.className   = 'btn-secondary';
    btn.onclick     = closeSpaceDetail;
  }

  /* Position the popup just below the clicked cell */
  const rect = e.currentTarget.getBoundingClientRect();
  const popup = document.getElementById('space-popup');
  popup.style.top  = (rect.bottom + window.scrollY + 8) + 'px';
  let left = rect.left + window.scrollX;
  if (left + 180 > window.innerWidth) left = window.innerWidth - 190;
  popup.style.left = left + 'px';
  popup.classList.add('show');
}

function closeSpaceDetail() {
  document.getElementById('space-popup').classList.remove('show');
  if (_selectedEl) { _selectedEl.classList.remove('selected'); _selectedEl = null; }
}

/* Dismiss the popup when clicking outside it */
document.addEventListener('click', (e) => {
  if (!e.target.closest('.space') && !e.target.closest('.space-popup')) {
    closeSpaceDetail();
  }
});

function cap(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}


/* ── Init ───────────────────────────────────────────────── */

loadSpaces();
loadActivity();
setInterval(loadSpaces,   30000); /* refresh grid every 30 s */
setInterval(loadActivity, 60000); /* refresh activity every 60 s */
