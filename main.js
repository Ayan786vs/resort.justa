// ─── ROOM DATA ─────────────────────────────
const ROOMS = [
  {
    id: 'superior',
    name: 'Superior Room',
    size: '300 sq.ft.',
    guests: '3 Guests',
    bed: '1 King / Twin Bed',
    displayPrice: 4581,
    amenities: ['Cloud Bed™', 'Rain Shower', '43″ TV', 'Wi-Fi', 'A/C'],
    thumb: 'photos/Screenshot 2026-03-05 131630.png',
    tag: 'Best Value'
  },
  {
    id: 'premium',
    name: 'Premium Room',
    size: '315 sq.ft.',
    guests: '3 Guests',
    bed: '1 King Bed',
    displayPrice: 5011,
    amenities: ['Cloud Bed™', 'Rain Shower', '43″ TV', 'Wi-Fi', 'Garden View'],
    thumb: 'photos/Screenshot 2026-03-05 131705.png',
    tag: ''
  },
  {
    id: 'deluxe',
    name: 'Deluxe Room',
    size: '420 sq.ft.',
    guests: '3 Guests',
    bed: '1 King Bed',
    displayPrice: 5872,
    amenities: ['Cloud Bed™', 'Rain Shower', '43″ TV', 'Snack Bar', 'Pool View'],
    thumb: 'photos/Screenshot 2026-03-05 131810.png',
    tag: 'Most Popular'
  },
  {
    id: 'family',
    name: 'Family Room',
    size: '420 sq.ft.',
    guests: '5 Guests',
    bed: '1 King + Twin Beds',
    displayPrice: 6254,
    amenities: ['Cloud Beds™', 'Rain Shower', '43″ TV', 'Interconnected', 'Wi-Fi'],
    thumb: 'photos/Screenshot 2026-03-05 131630.png',
    tag: 'Family Pick'
  },
  {
    id: 'suite',
    name: 'Suite',
    size: '580 sq.ft.',
    guests: '4 Guests',
    bed: '1 King Bed',
    displayPrice: 9018,
    amenities: ['Private Jacuzzi', 'Cloud Bed™', 'Rain Shower', 'Butler Service', 'Pool View'],
    thumb: 'photos/Screenshot 2026-03-05 131848.png',
    tag: 'Premium'
  }
];

// ─── BOOKING STATE ──────────────────────────
const state = {
  checkin: null,
  checkout: null,
  nights: 0,
  guests: '2 Guests',
  roomType: 'Any Room',
  selectedRoom: null,
  guestFirst: '',
  guestLast: '',
  guestEmail: '',
  guestPhone: '',
  guestCode: '+91',
  guestRequests: '',
  guestGST: '',
  payMethod: 'hotel'
};

// ─── INIT ───────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  const checkinPicker = flatpickr("#checkin", {
    dateFormat: "d-m-Y",
    minDate: "today",
    theme: "dark",
    disableMobile: true,
    onChange: function (selectedDates) {
      state.checkin = selectedDates[0];
      checkoutPicker.set('minDate', new Date(selectedDates[0].getTime() + 86400000));
      recalcNights();
    }
  });

  const checkoutPicker = flatpickr("#checkout", {
    dateFormat: "d-m-Y",
    minDate: "today",
    disableMobile: true,
    theme: "dark",
    onChange: function (selectedDates) {
      state.checkout = selectedDates[0];
      recalcNights();
    }
  });

  document.querySelectorAll('.booking-field').forEach(field => {
    field.addEventListener('click', () => {
      const input = field.querySelector('input:not([type="hidden"])');
      if (input) input.click();
    });
  });

  window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  });

  const dropdowns = document.querySelectorAll('.booking-form .custom-dropdown');
  dropdowns.forEach(dropdown => {
    const selectedText = dropdown.querySelector('.selected-text');
    const optionItems = dropdown.querySelectorAll('.dropdown-option');
    const hiddenInput = dropdown.querySelector('input[type="hidden"]');

    dropdown.addEventListener('click', () => {
      dropdowns.forEach(d => { if (d !== dropdown) d.classList.remove('active'); });
      dropdown.classList.toggle('active');
    });

    optionItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedText.textContent = item.textContent;
        hiddenInput.value = item.textContent;
        if (dropdown.id === 'guests-dropdown') state.guests = item.textContent;
        if (dropdown.id === 'roomtype-dropdown') state.roomType = item.textContent;
        optionItems.forEach(opt => opt.classList.remove('selected'));
        item.classList.add('selected');
        dropdown.classList.remove('active');
      });
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.booking-form .custom-dropdown')) {
      dropdowns.forEach(d => d.classList.remove('active'));
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBookingModal();
  });
});

// ─── UTILS ─────────────────────────────────
function recalcNights() {
  if (state.checkin && state.checkout) {
    const diff = (state.checkout - state.checkin) / 86400000;
    state.nights = diff > 0 ? Math.round(diff) : 0;
  }
}

function fmtDate(d) {
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function fmtINR(n) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

function generateBookingId() {
  return 'JUSTA-' + Date.now().toString(36).toUpperCase().slice(-6);
}

// ─── MODAL ──────────────────────────────────
window.openBookingModal = function () {
  state.guests = document.getElementById('guests').value || '2 Guests';
  state.roomType = document.getElementById('roomtype').value || 'Any Room';
  buildRoomList();
  updateSummaryText();
  document.getElementById('bm-overlay').classList.add('open');
  document.getElementById('bm-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
  goToStep(1, true);
};

window.closeBookingModal = function () {
  document.getElementById('bm-overlay').classList.remove('open');
  document.getElementById('bm-modal').classList.remove('open');
  document.body.style.overflow = '';
};

window.goToStep = function (n, silent) {
  document.querySelectorAll('.bm-panel').forEach((p, i) => {
    p.classList.toggle('active', i === n - 1);
  });
  document.querySelectorAll('.bm-step').forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i + 1 < n) dot.classList.add('done');
    if (i + 1 === n) dot.classList.add('active');
  });
  if (!silent) document.getElementById('bm-modal').scrollTop = 0;
  if (n === 3) fillPaymentSummary();
};

// ─── STEP 1: ROOMS ──────────────────────────
function buildRoomList() {
  const list = document.getElementById('bm-rooms-list');
  list.innerHTML = '';

  let rooms = ROOMS;
  if (state.roomType && state.roomType !== 'Any Room') {
    const filtered = ROOMS.filter(r => r.name.toLowerCase().includes(state.roomType.toLowerCase().split(' ')[0]));
    if (filtered.length > 0) rooms = filtered;
  }

  rooms.forEach(room => {
    const nights = state.nights || 1;
    const discounted = Math.round(room.displayPrice * 0.82);
    const total = discounted * nights;

    const div = document.createElement('div');
    div.className = 'bm-room-item' + (state.selectedRoom && state.selectedRoom.id === room.id ? ' selected' : '');
    div.dataset.roomId = room.id;

    const tagsHtml = room.amenities.slice(0, 3).map(a =>
      '<span class="bm-amenity-tag">' + a + '</span>'
    ).join('');

    const tagBadge = room.tag
      ? '<span style="font-size:0.58rem;background:var(--gold);color:#fff;padding:0.15rem 0.5rem;margin-bottom:0.3rem;display:inline-block;letter-spacing:0.1em;text-transform:uppercase;">' + room.tag + '</span><br>'
      : '';

    div.innerHTML =
      '<img class="bm-room-thumb" src="' + room.thumb + '" alt="' + room.name + '" loading="lazy" />' +
      '<div class="bm-room-info">' +
      tagBadge +
      '<div class="bm-room-item-name">' + room.name + '</div>' +
      '<div class="bm-room-item-meta">📐 ' + room.size + ' &nbsp;·&nbsp; 👥 ' + room.guests + ' &nbsp;·&nbsp; 🛏️ ' + room.bed + '</div>' +
      '<div class="bm-room-item-amenities">' + tagsHtml + '</div>' +
      '</div>' +
      '<div class="bm-room-pricing">' +
      '<div class="bm-room-orig-price">' + fmtINR(room.displayPrice) + '/night</div>' +
      '<div class="bm-room-disc-price">' + fmtINR(discounted) + '</div>' +
      '<div class="bm-room-per-night">/ night (incl. taxes)</div>' +
      (nights > 1 ? '<div class="bm-room-total-price">Total: ' + fmtINR(total) + ' for ' + nights + ' nights</div>' : '') +
      '</div>' +
      '<span class="bm-room-select-badge">Selected ✓</span>';

    div.addEventListener('click', () => selectRoom(room, div));
    list.appendChild(div);
  });
}

function selectRoom(room, el) {
  state.selectedRoom = room;
  document.querySelectorAll('.bm-room-item').forEach(i => i.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('bm-step1-next').disabled = false;
}

function updateSummaryText() {
  const el = document.getElementById('bm-stay-summary');
  if (state.checkin && state.checkout && state.nights > 0) {
    el.textContent = fmtDate(state.checkin) + ' → ' + fmtDate(state.checkout) + ' · ' + state.nights + ' night' + (state.nights > 1 ? 's' : '') + ' · ' + state.guests;
  } else {
    el.textContent = 'All rooms shown — select dates above for exact pricing';
  }
}

// ─── STEP 2: GUEST DETAILS ──────────────────
window.validateGuestAndNext = function () {
  const fields = [
    { id: 'gf-first', msg: 'Please enter your first name' },
    { id: 'gf-last', msg: 'Please enter your last name' },
    { id: 'gf-email', msg: 'Please enter a valid email address', validate: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); } },
    { id: 'gf-phone', msg: 'Please enter a valid phone number', validate: function (v) { return /^\d{7,15}$/.test(v.replace(/\s/g, '')); } }
  ];

  let valid = true;
  fields.forEach(function (f) {
    const inp = document.getElementById(f.id);
    const wrap = inp.closest('.bm-field');
    let errEl = wrap.querySelector('.bm-error-msg');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'bm-error-msg';
      wrap.appendChild(errEl);
    }
    const val = inp.value.trim();
    const ok = val !== '' && (f.validate ? f.validate(val) : true);
    wrap.classList.toggle('has-error', !ok);
    errEl.textContent = ok ? '' : f.msg;
    if (!ok) valid = false;
  });

  if (valid) {
    state.guestFirst = document.getElementById('gf-first').value.trim();
    state.guestLast = document.getElementById('gf-last').value.trim();
    state.guestEmail = document.getElementById('gf-email').value.trim();
    state.guestPhone = document.getElementById('gf-phone').value.trim();
    state.guestCode = document.getElementById('gf-code').value;
    state.guestRequests = document.getElementById('gf-requests').value.trim();
    state.guestGST = document.getElementById('gf-gst').value.trim();
    goToStep(3);
  }
};

// ─── STEP 3: PAYMENT ────────────────────────
function fillPaymentSummary() {
  if (!state.selectedRoom) return;
  const nights = state.nights || 1;
  const discounted = Math.round(state.selectedRoom.displayPrice * 0.82);
  const discountAmt = state.selectedRoom.displayPrice - discounted;
  const total = discounted * nights;

  document.getElementById('pay-room-name').textContent = state.selectedRoom.name;
  document.getElementById('pay-dates').textContent =
    state.checkin && state.checkout
      ? fmtDate(state.checkin) + ' → ' + fmtDate(state.checkout) + ' (' + nights + ' night' + (nights > 1 ? 's' : '') + ')'
      : '—';
  document.getElementById('pay-guests').textContent = state.guests;
  document.getElementById('pay-base').textContent = fmtINR(state.selectedRoom.displayPrice) + ' × ' + nights + ' night' + (nights > 1 ? 's' : '');
  document.getElementById('pay-discount').textContent = '−' + fmtINR(discountAmt * nights);
  document.getElementById('pay-total').textContent = fmtINR(total);
  document.getElementById('bm-confirm-btn').textContent =
    state.payMethod === 'online' ? 'Pay ' + fmtINR(total) + ' Now' : 'Confirm Reservation';
}

window.togglePayMethod = function (val) {
  state.payMethod = val;
  document.getElementById('bm-card-fields').style.display = val === 'online' ? 'block' : 'none';
  fillPaymentSummary();
};

window.formatCardNumber = function (input) {
  var v = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = v.replace(/(.{4})/g, '$1 ').trim();
};

window.formatExpiry = function (input) {
  var v = input.value.replace(/\D/g, '').substring(0, 4);
  if (v.length >= 3) v = v.substring(0, 2) + ' / ' + v.substring(2);
  input.value = v;
};

// ─── COMPLETE BOOKING ───────────────────────
window.completeBooking = function () {
  if (state.payMethod === 'online') {
    var cn = document.getElementById('card-number');
    var ce = document.getElementById('card-expiry');
    var cv = document.getElementById('card-cvv');
    var cname = document.getElementById('card-name');
    if (!cname.value || cn.value.replace(/\s/g, '').length < 16 || ce.value.length < 7 || cv.value.length < 3) {
      alert('Please complete all card details before confirming.');
      return;
    }
  }

  var bookingId = generateBookingId();
  var nights = state.nights || 1;
  var discounted = Math.round(state.selectedRoom.displayPrice * 0.82);
  var total = discounted * nights;

  document.getElementById('bm-booking-id').textContent = bookingId;
  document.getElementById('bm-confirm-details').innerHTML =
    '<table style="width:100%;border-collapse:collapse;">' +
    '<tr><td style="padding:0.35rem 0;width:40%;"><strong>Guest Name</strong></td><td>' + state.guestFirst + ' ' + state.guestLast + '</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Email</strong></td><td>' + state.guestEmail + '</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Phone</strong></td><td>' + state.guestCode + ' ' + state.guestPhone + '</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Room</strong></td><td>' + state.selectedRoom.name + '</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Check-in</strong></td><td>' + fmtDate(state.checkin) + ' at 2:00 PM</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Check-out</strong></td><td>' + fmtDate(state.checkout) + ' at 11:00 AM</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Duration</strong></td><td>' + nights + ' night' + (nights > 1 ? 's' : '') + '</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Total Amount</strong></td><td style="color:var(--gold-dark);font-weight:600;">' + fmtINR(total) + '</td></tr>' +
    '<tr><td style="padding:0.35rem 0;"><strong>Payment</strong></td><td>' + (state.payMethod === 'online' ? '✅ Paid online' : '🏨 Pay at hotel') + '</td></tr>' +
    (state.guestRequests ? '<tr><td style="padding:0.35rem 0;"><strong>Special Requests</strong></td><td>' + state.guestRequests + '</td></tr>' : '') +
    '</table>';

  goToStep(4);
};

// ─── PRINT CONFIRMATION ─────────────────────
window.printConfirmation = function () {
  var details = document.getElementById('bm-confirm-details').innerHTML;
  var bookingId = document.getElementById('bm-booking-id').textContent;
  var printWin = window.open('', '_blank', 'width=700,height=600');
  printWin.document.write('<!DOCTYPE html><html><head><title>Booking Confirmation – ' + bookingId + '</title>' +
    '<style>body{font-family:Georgia,serif;padding:3rem;color:#2c2416;}h1{font-size:1.8rem;margin-bottom:0.5rem;}h2{font-size:1.1rem;color:#b8975a;margin-bottom:1.5rem;font-weight:normal;}' +
    'table{width:100%;border-collapse:collapse;margin-top:1.5rem;}td{padding:0.5rem 0.5rem;border-bottom:1px solid #eee;font-size:0.9rem;}td:first-child{font-weight:bold;width:40%;}' +
    '.footer{margin-top:2rem;font-size:0.75rem;color:#888;border-top:1px solid #eee;padding-top:1rem;}</style></head><body>' +
    '<h1>jüSTa Ssatva Resort, Udaipur</h1><h2>Reservation Confirmation</h2>' +
    '<p><strong>Booking ID: ' + bookingId + '</strong></p>' +
    details +
    '<div class="footer">Plot No. 01, Rajasthan Housing Board, Savina, Udaipur, Rajasthan – 313002<br>' +
    '📞 +91-9145-979-600 &nbsp;|&nbsp; reservations.ssatva@justahotels.com<br>' +
    'This is a courtesy confirmation. Please carry this document at check-in.</div>' +
    '</body></html>');
  printWin.document.close();
  printWin.print();
};
