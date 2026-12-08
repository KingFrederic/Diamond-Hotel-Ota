const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

function startApp(t) {
  const dom = new JSDOM(html, {
    url: 'https://hotel.example/',
    runScripts: 'dangerously',
    pretendToBeVisual: true
  });
  const win = dom.window;
  win.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  let openedUrl = null;
  win.open = (url) => { openedUrl = url; return null; };
  win.eval(script);
  t.after(() => win.close());
  return { win, doc: win.document, opened: () => openedUrl };
}

function change(win, input, value) {
  input.value = value;
  input.dispatchEvent(new win.Event('change', { bubbles: true }));
}

function submit(win, doc) {
  doc.querySelector('#guestForm').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
}

function card(doc, id) {
  return doc.querySelector(`.room-card[data-room-id="${id}"]`);
}

test('room filters, carousel controls, and keyboard navigation', (t) => {
  const { win, doc } = startApp(t);
  assert.equal(doc.querySelectorAll('.room-card').length, 8);
  assert.equal(doc.querySelectorAll('.carousel-slide').length, 32);
  assert.equal(doc.querySelectorAll('.amenity-pills').length, 8);
  for (const pills of doc.querySelectorAll('.amenity-pills')) assert.equal(pills.children.length, 5);
  doc.querySelector('[data-filter="Deluxe"]').click();
  assert.equal(doc.querySelectorAll('.room-card:not(.is-hidden)').length, 2);
  const tab = doc.querySelector('[data-filter="Deluxe"]');
  tab.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.equal(doc.querySelector('[data-filter="Executive"]').getAttribute('aria-selected'), 'true');
  doc.querySelector('[data-filter="all"]').click();

  const carousel = card(doc, 'standard-classic').querySelector('[data-carousel]');
  carousel.querySelector('[data-next]').click();
  assert.equal(carousel.querySelector('[data-counter]').textContent, '2 / 4');
  assert.equal(carousel.querySelector('[data-dot="1"]').getAttribute('aria-pressed'), 'true');
  assert.equal(carousel.querySelectorAll('.carousel-slide')[0].getAttribute('aria-hidden'), 'true');
  carousel.querySelector('[data-dot="3"]').click();
  carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.equal(carousel.querySelector('[data-counter]').textContent, '1 / 4');
});

test('room quantities and dates update all booking totals', (t) => {
  const { win, doc } = startApp(t);
  const room = card(doc, 'standard-classic');
  room.querySelector('[data-select]').click();
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '1');
  assert.equal(doc.querySelector('#grandTotal').textContent, '₦90,000');
  room.querySelector('[data-inc]').click();
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '2');
  assert.equal(doc.querySelector('#grandTotal').textContent, '₦180,000');

  const checkIn = win.todayPlus(10);
  const checkOut = win.todayPlus(13);
  change(win, room.querySelector('[data-checkin]'), checkIn);
  change(win, room.querySelector('[data-checkout]'), checkOut);
  assert.equal(doc.querySelector('#grandTotal').textContent, '₦270,000');
  assert.equal(room.querySelector('[data-nights]').textContent.trim(), '3 nights');
  assert.equal(doc.querySelector('[data-s-checkin]').value, checkIn);
  assert.equal(doc.querySelector('[data-s-checkout]').value, checkOut);

  card(doc, 'deluxe-king').querySelector('[data-select]').click();
  assert.equal(doc.querySelector('#grandTotal').textContent, '₦420,000');
  doc.querySelector('[data-summary-id="deluxe-king"] [data-s-inc]').click();
  assert.equal(doc.querySelector('#grandTotal').textContent, '₦570,000');
  doc.querySelector('[data-summary-id="deluxe-king"] [data-remove]').click();
  assert.equal(doc.querySelector('#grandTotal').textContent, '₦270,000');
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '2');
});

test('rejects invalid dates, including past check-in, before opening WhatsApp', (t) => {
  const { win, doc, opened } = startApp(t);
  const room = card(doc, 'standard-classic');
  room.querySelector('[data-select]').click();
  change(win, room.querySelector('[data-checkin]'), win.todayPlus(-1));
  assert.match(room.querySelector('[data-date-error]').textContent, /past/);
  assert.equal(doc.querySelector('#grandTotal').textContent, 'Check dates');
  submit(win, doc);
  assert.match(doc.querySelector('#formError').textContent, /invalid dates/);
  assert.equal(opened(), null);

  const checkIn = win.todayPlus(10);
  change(win, room.querySelector('[data-checkin]'), checkIn);
  change(win, room.querySelector('[data-checkout]'), win.todayPlus(9));
  assert.match(room.querySelector('[data-date-error]').textContent, /after check-in/);
  assert.match(doc.querySelector('#waPreview').textContent, /valid dates/);
  submit(win, doc);
  assert.equal(opened(), null);

  change(win, room.querySelector('[data-checkout]'), '');
  assert.match(room.querySelector('[data-date-error]').textContent, /both check-in and check-out/);
});

test('validates guest details and generates the exact multi-room WhatsApp message', (t) => {
  const { win, doc, opened } = startApp(t);
  submit(win, doc);
  assert.match(doc.querySelector('#formError').textContent, /select at least one room/);
  assert.equal(opened(), null);

  const standard = card(doc, 'standard-classic');
  standard.querySelector('[data-select]').click();
  standard.querySelector('[data-inc]').click();
  const firstIn = win.todayPlus(10), firstOut = win.todayPlus(13);
  change(win, standard.querySelector('[data-checkin]'), firstIn);
  change(win, standard.querySelector('[data-checkout]'), firstOut);
  const deluxe = card(doc, 'deluxe-king');
  deluxe.querySelector('[data-select]').click();
  const secondIn = deluxe.querySelector('[data-checkin]').value;
  const secondOut = deluxe.querySelector('[data-checkout]').value;

  doc.querySelector('#guestName').value = 'Adaeze Okafor';
  doc.querySelector('#guestEmail').value = 'not-an-email';
  doc.querySelector('#guestPhone').value = '+234 801 234 5678';
  submit(win, doc);
  assert.equal(doc.querySelector('#errorEmail').hidden, false);
  assert.equal(opened(), null);

  const name = doc.querySelector('#guestName');
  name.focus();
  name.setSelectionRange(3, 3);
  name.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(name.selectionStart, 3, 'preview must not move the text cursor');
  doc.querySelector('#guestEmail').value = 'adaeze@example.com';
  submit(win, doc);
  const url = new URL(opened());
  assert.equal(url.origin + url.pathname, 'https://wa.me/13013054910');
  const message = url.searchParams.get('text');
  const expected = [
    '*NEW RESERVATION - DIAMOND HOTEL (OTA, OGUN STATE)*',
    '',
    '*Guest Details:*',
    '- Name: Adaeze Okafor',
    '- Email: adaeze@example.com',
    '- Phone: +234 801 234 5678',
    '',
    '*Booked Rooms:*',
    '1. Standard Classic Room (Standard) x 2',
    `   Check-in: ${win.formatDate(firstIn)} | Check-out: ${win.formatDate(firstOut)} (3 Days/Nights)`,
    '   Rate: ₦45,000/night | Subtotal: ₦270,000',
    '2. Deluxe King Room (Deluxe) x 1',
    `   Check-in: ${win.formatDate(secondIn)} | Check-out: ${win.formatDate(secondOut)} (2 Days/Nights)`,
    '   Rate: ₦75,000/night | Subtotal: ₦150,000',
    '',
    '*Total Amount:* ₦420,000',
    '*Special Requests:* None'
  ].join('\n');
  assert.equal(message, expected);
});

test('calendar-day nights cover leap days and quantity controls reset after removal', (t) => {
  const { win, doc } = startApp(t);
  assert.equal(win.nightsBetween('2028-02-28', '2028-03-01'), 2);
  assert.equal(win.nightsBetween('2027-03-13', '2027-03-15'), 2);
  assert.equal(win.nightsBetween('2028-02-30', '2028-03-01'), 0);
  const room = card(doc, 'standard-classic');
  room.querySelector('[data-select]').click();
  for (let i = 0; i < 9; i++) room.querySelector('[data-inc]').click();
  assert.equal(room.querySelector('[data-inc]').disabled, true);
  room.querySelector('[data-select]').click();
  assert.equal(room.querySelector('[data-inc]').disabled, false);
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '0');
  assert.equal(doc.querySelector('#summaryTotalRow').hidden, true);
});

test('requires a name, valid email, and phone number', (t) => {
  const { win, doc, opened } = startApp(t);
  card(doc, 'standard-classic').querySelector('[data-select]').click();
  submit(win, doc);
  assert.equal(doc.querySelector('#errorName').hidden, false);
  assert.equal(doc.querySelector('#errorEmail').hidden, false);
  assert.equal(doc.querySelector('#errorPhone').hidden, false);
  assert.equal(opened(), null);

  doc.querySelector('#guestName').value = 'Li';
  doc.querySelector('#guestEmail').value = 'li@example.com';
  doc.querySelector('#guestPhone').value = '123';
  submit(win, doc);
  assert.equal(doc.querySelector('#errorName').hidden, true);
  assert.equal(doc.querySelector('#errorEmail').hidden, true);
  assert.equal(doc.querySelector('#errorPhone').hidden, false);
  assert.equal(opened(), null);

  doc.querySelector('#guestPhone').value = '+234 801 234 5678';
  submit(win, doc);
  assert.match(opened(), /^https:\/\/wa\.me\/13013054910\?text=/);
});
