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

function setStay(win, roomCard, checkInOffset, checkOutOffset) {
  change(win, roomCard.querySelector('[data-checkin]'), win.todayPlus(checkInOffset));
  change(win, roomCard.querySelector('[data-checkout]'), win.todayPlus(checkOutOffset));
}

test('the site reflects the hotel sign and uses only confirmed room categories', (t) => {
  const { doc } = startApp(t);
  assert.match(doc.title, /Sing @ Diamond International Hotel & Suites/);
  assert.match(doc.querySelector('#location').textContent, /Behind Cannaland Ark/);
  assert.match(doc.querySelector('#location').textContent, /7 Acres, Idiroko Road/);
  assert.equal(doc.querySelector('a[href="tel:+2348084604180"]') !== null, true);
  assert.equal(doc.querySelector('a[href="mailto:singdiamondinternationalhotel@gmail.com"]') !== null, true);
  assert.equal(doc.querySelectorAll('.room-card').length, 6);
  assert.deepEqual(
    Array.from(doc.querySelectorAll('.room-card')).map((item) => item.dataset.category),
    ['Semi Standard', 'Standard', 'Semi Deluxe', 'Deluxe', 'Comfort Suite', 'Presidential']
  );
  assert.match(doc.querySelector('.content-note').textContent, /illustrative previews/i);
});

test('room filters, carousel controls, and keyboard navigation', (t) => {
  const { win, doc } = startApp(t);
  assert.equal(doc.querySelectorAll('.room-card').length, 6);
  assert.equal(doc.querySelectorAll('.carousel-slide').length, 24);
  doc.querySelector('[data-filter="Deluxe"]').click();
  assert.equal(doc.querySelectorAll('.room-card:not(.is-hidden)').length, 1);
  const tab = doc.querySelector('[data-filter="Deluxe"]');
  tab.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.equal(doc.querySelector('[data-filter="Comfort Suite"]').getAttribute('aria-selected'), 'true');
  doc.querySelector('[data-filter="all"]').click();

  const carousel = card(doc, 'semi-standard').querySelector('[data-carousel]');
  carousel.querySelector('[data-next]').click();
  assert.equal(carousel.querySelector('[data-counter]').textContent, '2 / 4');
  assert.equal(carousel.querySelector('[data-dot="1"]').getAttribute('aria-pressed'), 'true');
  assert.equal(carousel.querySelectorAll('.carousel-slide')[0].getAttribute('aria-hidden'), 'true');
  carousel.querySelector('[data-dot="3"]').click();
  carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.equal(carousel.querySelector('[data-counter]').textContent, '1 / 4');
});

test('room quantities, dates, and enquiry summary stay in sync', (t) => {
  const { win, doc } = startApp(t);
  const semiStandard = card(doc, 'semi-standard');
  semiStandard.querySelector('[data-select]').click();
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '1');
  assert.equal(doc.querySelector('#grandTotal').textContent, 'Check dates');
  semiStandard.querySelector('[data-inc]').click();
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '2');

  setStay(win, semiStandard, 10, 13);
  assert.equal(doc.querySelector('#grandTotal').textContent, 'Rate on request');
  assert.equal(semiStandard.querySelector('[data-nights]').textContent.trim(), '3 nights');
  assert.equal(doc.querySelector('[data-s-checkin]').value, win.todayPlus(10));
  assert.equal(doc.querySelector('[data-s-checkout]').value, win.todayPlus(13));

  const deluxe = card(doc, 'deluxe');
  deluxe.querySelector('[data-select]').click();
  setStay(win, deluxe, 20, 22);
  assert.equal(doc.querySelector('#grandTotal').textContent, 'Rate on request');
  doc.querySelector('[data-summary-id="deluxe"] [data-s-inc]').click();
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '4');
  doc.querySelector('[data-summary-id="deluxe"] [data-remove]').click();
  assert.equal(doc.querySelector('#grandTotal').textContent, 'Rate on request');
  assert.equal(doc.querySelector('#selectedCountBadge').textContent, '2');
});

test('rejects invalid dates before opening WhatsApp', (t) => {
  const { win, doc, opened } = startApp(t);
  const room = card(doc, 'semi-standard');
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
  assert.match(doc.querySelector('#waPreview').textContent, /Choose valid dates/);
  submit(win, doc);
  assert.equal(opened(), null);

  change(win, room.querySelector('[data-checkout]'), '');
  assert.match(room.querySelector('[data-date-error]').textContent, /both check-in and check-out/);
});

test('validates guest details and prepares an accurate multi-room WhatsApp enquiry', (t) => {
  const { win, doc, opened } = startApp(t);
  submit(win, doc);
  assert.match(doc.querySelector('#formError').textContent, /select at least one room type/);
  assert.equal(opened(), null);

  const semiStandard = card(doc, 'semi-standard');
  semiStandard.querySelector('[data-select]').click();
  semiStandard.querySelector('[data-inc]').click();
  setStay(win, semiStandard, 10, 13);

  const deluxe = card(doc, 'deluxe');
  deluxe.querySelector('[data-select]').click();
  setStay(win, deluxe, 20, 22);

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
  assert.equal(url.origin + url.pathname, 'https://wa.me/2348084604180');
  const message = url.searchParams.get('text');
  const expected = [
    '*STAY ENQUIRY - SING @ DIAMOND INTERNATIONAL HOTEL & SUITES*',
    '',
    '*Guest details:*',
    '- Name: Adaeze Okafor',
    '- Email: adaeze@example.com',
    '- Phone: +234 801 234 5678',
    '',
    '*Requested room types:*',
    '1. Semi Standard Room x 2',
    `   Check-in: ${win.formatDate(win.todayPlus(10))} | Check-out: ${win.formatDate(win.todayPlus(13))} (3 nights)`,
    '   Rate: Please confirm current rate | Subtotal: To be confirmed',
    '2. Deluxe Room x 1',
    `   Check-in: ${win.formatDate(win.todayPlus(20))} | Check-out: ${win.formatDate(win.todayPlus(22))} (2 nights)`,
    '   Rate: Please confirm current rate | Subtotal: To be confirmed',
    '',
    '*Rate & availability:* Please confirm directly with the hotel',
    '*Estimated total:* To be confirmed by the hotel',
    '*Hotel address:* Behind Cannaland Ark, 7 Acres, Idiroko Road, Ota, Ogun State',
    '*Special requests:* None'
  ].join('\n');
  assert.equal(message, expected);
});

test('calendar-day nights handle leap days and quantity controls reset after removal', (t) => {
  const { win, doc } = startApp(t);
  assert.equal(win.nightsBetween('2028-02-28', '2028-03-01'), 2);
  assert.equal(win.nightsBetween('2027-03-13', '2027-03-15'), 2);
  assert.equal(win.nightsBetween('2028-02-30', '2028-03-01'), 0);
  const room = card(doc, 'semi-standard');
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
  card(doc, 'semi-standard').querySelector('[data-select]').click();
  setStay(win, card(doc, 'semi-standard'), 10, 11);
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
  assert.match(opened(), /^https:\/\/wa\.me\/2348084604180\?text=/);
});
