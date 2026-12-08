/* Diamond Hotel · Ota - booking application logic */

const WHATSAPP_NUMBER = "13013054910";

const AMENITIES = {
  wifi: "High-Speed Wi-Fi",
  ac: "Air Conditioning",
  tv: "Smart TV",
  desk: "Work Desk",
  breakfast: "Breakfast Included"
};

const ROOMS = [
  {
    id: "standard-classic",
    name: "Standard Classic Room",
    category: "Standard",
    price: 45000,
    guests: 2,
    size: "28 sqm",
    bed: "Queen bed",
    desc: "A calm, well lit room with warm neutrals, crisp linen and everything you need for a comfortable stay.",
    amenities: ["wifi", "ac", "tv", "breakfast"],
    images: [
      { src: "assets/standard-classic-1.jpg", label: "Bedroom view" },
      { src: "assets/standard-classic-2.jpg", label: "Window view" },
      { src: "assets/standard-classic-3.jpg", label: "Bed detail" },
      { src: "assets/standard-classic-4.jpg", label: "Bathroom" }
    ]
  },
  {
    id: "standard-twin",
    name: "Standard Twin Room",
    category: "Standard",
    price: 52000,
    guests: 2,
    size: "32 sqm",
    bed: "Two single beds",
    desc: "Perfect for colleagues or friends travelling together, with two neatly made beds and generous space.",
    amenities: ["wifi", "ac", "tv", "desk"],
    images: [
      { src: "assets/standard-twin-1.jpg", label: "Twin beds" },
      { src: "assets/standard-twin-2.jpg", label: "Room view" },
      { src: "assets/standard-twin-3.jpg", label: "Bed detail" },
      { src: "assets/standard-twin-4.jpg", label: "Window view" }
    ]
  },
  {
    id: "deluxe-king",
    name: "Deluxe King Room",
    category: "Deluxe",
    price: 75000,
    guests: 2,
    size: "38 sqm",
    bed: "King bed",
    desc: "A spacious king room with layered lighting, soft textures and a quiet corner made for slow mornings.",
    amenities: ["wifi", "ac", "tv", "desk", "breakfast"],
    images: [
      { src: "assets/deluxe-king-1.jpg", label: "King bedroom" },
      { src: "assets/deluxe-king-2.jpg", label: "Bed view" },
      { src: "assets/deluxe-king-3.jpg", label: "Lounge corner" },
      { src: "assets/deluxe-king-4.jpg", label: "Bathroom" }
    ]
  },
  {
    id: "deluxe-queen",
    name: "Deluxe Queen Room",
    category: "Deluxe",
    price: 85000,
    guests: 3,
    size: "42 sqm",
    bed: "Queen bed plus sofa",
    desc: "Warm, generous and light filled, with a sofa nook for reading, relaxing or hosting a small gathering.",
    amenities: ["wifi", "ac", "tv", "desk", "breakfast"],
    images: [
      { src: "assets/deluxe-queen-1.jpg", label: "Queen bedroom" },
      { src: "assets/deluxe-queen-2.jpg", label: "Window view" },
      { src: "assets/deluxe-queen-3.jpg", label: "Reading corner" },
      { src: "assets/deluxe-queen-4.jpg", label: "Bathroom" }
    ]
  },
  {
    id: "executive-suite",
    name: "Executive Suite",
    category: "Executive",
    price: 120000,
    guests: 3,
    size: "55 sqm",
    bed: "King bed",
    desc: "A separate lounge, a proper work desk and a king bedroom. Built for business stays and longer visits.",
    amenities: ["wifi", "ac", "tv", "desk", "breakfast"],
    images: [
      { src: "assets/executive-suite-1.jpg", label: "Lounge view" },
      { src: "assets/executive-suite-2.jpg", label: "Living space" },
      { src: "assets/executive-suite-3.jpg", label: "King bedroom" },
      { src: "assets/executive-suite-4.jpg", label: "Bathroom" }
    ]
  },
  {
    id: "executive-business",
    name: "Executive Business Suite",
    category: "Executive",
    price: 145000,
    guests: 4,
    size: "62 sqm",
    bed: "King bed plus sofa bed",
    desc: "Extra workspace, a meeting ready lounge and fast Wi-Fi throughout. Ideal for teams and executives.",
    amenities: ["wifi", "ac", "tv", "desk", "breakfast"],
    images: [
      { src: "assets/executive-business-1.jpg", label: "Lounge view" },
      { src: "assets/executive-business-2.jpg", label: "Living space" },
      { src: "assets/executive-business-3.jpg", label: "Bedroom view" },
      { src: "assets/executive-business-4.jpg", label: "Bathroom" }
    ]
  },
  {
    id: "presidential-suite",
    name: "Presidential Suite",
    category: "Presidential/Royal Suite",
    price: 250000,
    guests: 4,
    size: "85 sqm",
    bed: "King bed",
    desc: "Our signature suite with a grand bedroom, elegant lounge and marble bathroom. A stay to remember.",
    amenities: ["wifi", "ac", "tv", "desk", "breakfast"],
    images: [
      { src: "assets/presidential-suite-1.jpg", label: "Master bedroom" },
      { src: "assets/presidential-suite-2.jpg", label: "Suite view" },
      { src: "assets/presidential-suite-3.jpg", label: "Lounge view" },
      { src: "assets/presidential-suite-4.jpg", label: "Bedroom detail" }
    ]
  },
  {
    id: "royal-diamond-suite",
    name: "Royal Diamond Suite",
    category: "Presidential/Royal Suite",
    price: 350000,
    guests: 5,
    size: "110 sqm",
    bed: "King bed plus lounge",
    desc: "The finest address in the house. Sweeping space, a private lounge and terrace views for grand occasions.",
    amenities: ["wifi", "ac", "tv", "desk", "breakfast"],
    images: [
      { src: "assets/royal-suite-1.jpg", label: "Master bedroom" },
      { src: "assets/royal-suite-2.jpg", label: "Lounge view" },
      { src: "assets/royal-suite-3.jpg", label: "Terrace view" },
      { src: "assets/royal-suite-4.jpg", label: "Pool view" }
    ]
  }
];

/* State: roomId -> { qty, checkIn, checkOut } */
const selection = new Map();
const carouselState = new Map();

const $ = (sel, ctx) => (ctx || document).querySelector(sel);
const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

const roomsGrid = $("#roomsGrid");
const roomsEmpty = $("#roomsEmpty");
const summaryList = $("#summaryList");
const summaryEmpty = $("#summaryEmpty");
const summaryTotalRow = $("#summaryTotalRow");
const grandTotalEl = $("#grandTotal");
const summaryCountEl = $("#summaryCount");
const selectedCountBadge = $("#selectedCountBadge");
const floatingBar = $("#floatingBar");
const floatingCount = $("#floatingCount");
const floatingTotal = $("#floatingTotal");
const waPreview = $("#waPreview");
const toastEl = $("#toast");

function formatNaira(n) {
  return "₦" + Number(n).toLocaleString("en-NG");
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function todayPlus(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

function parseDate(value) {
  if (!value) return null;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function nightsBetween(checkIn, checkOut) {
  const a = parseDate(checkIn);
  const b = parseDate(checkOut);
  if (!a || !b) return 0;
  const diff = Math.round((b - a) / 86400000);
  return diff > 0 ? diff : 0;
}

function formatDate(value) {
  const d = parseDate(value);
  if (!d) return value || "Not set";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

function roomById(id) {
  return ROOMS.find((r) => r.id === id);
}

function lineSubtotal(room, entry) {
  return room.price * entry.qty * nightsBetween(entry.checkIn, entry.checkOut);
}

function grandTotal() {
  let total = 0;
  selection.forEach((entry, id) => {
    total += lineSubtotal(roomById(id), entry);
  });
  return total;
}

function totalSelectedRooms() {
  let count = 0;
  selection.forEach((entry) => { count += entry.qty; });
  return count;
}

/* ---------- Render room cards ---------- */
function renderRooms() {
  roomsGrid.innerHTML = ROOMS.map((room) => {
    const slides = room.images.map((img, i) => `
      <div class="carousel-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${room.images.length}: ${img.label}">
        <img src="${img.src}" alt="${room.name}, ${img.label}" loading="lazy" draggable="false" />
        <span class="slide-label">${img.label}</span>
      </div>`).join("");
    const dots = room.images.map((_, i) =>
      `<button class="carousel-dot${i === 0 ? " is-active" : ""}" data-dot="${i}" aria-label="Go to photo ${i + 1} of ${room.images.length}"></button>`
    ).join("");
    const pills = room.amenities.map((a) => `<span class="pill">${AMENITIES[a]}</span>`).join("");

    return `
    <article class="room-card" data-room-id="${room.id}" data-category="${room.category}">
      <div class="carousel" data-carousel aria-label="${room.name} photo gallery">
        <div class="carousel-track">${slides}</div>
        <span class="category-badge">${room.category}</span>
        <span class="carousel-counter" data-counter>1 / ${room.images.length}</span>
        <button class="carousel-btn prev" data-prev aria-label="Previous photo">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg>
        </button>
        <button class="carousel-btn next" data-next aria-label="Next photo">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
        </button>
        <div class="carousel-dots" role="tablist" aria-label="Photo pagination">${dots}</div>
      </div>
      <div class="room-body">
        <div class="room-top">
          <h3>${room.name}</h3>
          <p class="room-meta">${room.guests} Guests<br />${room.size} · ${room.bed}</p>
        </div>
        <p class="room-desc">${room.desc}</p>
        <div class="amenity-pills">${pills}</div>
        <div class="price-row">
          <span class="amount">${formatNaira(room.price)}</span>
          <span class="per">per night</span>
        </div>
        <div class="booking-controls" data-controls>
          <div class="date-row">
            <div class="control-field">
              <label for="checkin-${room.id}">Check-in</label>
              <input type="date" id="checkin-${room.id}" data-checkin min="${todayPlus(0)}" />
            </div>
            <div class="control-field">
              <label for="checkout-${room.id}">Check-out</label>
              <input type="date" id="checkout-${room.id}" data-checkout min="${todayPlus(1)}" />
            </div>
          </div>
          <div class="qty-row">
            <span class="qty-label">Rooms</span>
            <div class="qty-stepper" aria-label="Room quantity">
              <button class="qty-btn" data-dec aria-label="Decrease quantity">−</button>
              <span class="qty-value" data-qty>1</span>
              <button class="qty-btn" data-inc aria-label="Increase quantity">+</button>
            </div>
          </div>
          <p class="date-error" data-date-error hidden></p>
          <div class="nights-line">
            <span data-nights>Select this room to see your nights</span>
            <span class="subtotal" data-subtotal></span>
          </div>
          <button class="btn btn-dark select-btn" data-select>Select Room</button>
        </div>
      </div>
    </article>`;
  }).join("");

  $$(".room-card", roomsGrid).forEach((card) => {
    initCarousel(card);
    initCardControls(card);
  });
}

/* ---------- Carousel ---------- */
function initCarousel(card) {
  const roomId = card.dataset.roomId;
  const room = roomById(roomId);
  const carousel = $("[data-carousel]", card);
  const track = $(".carousel-track", carousel);
  const counter = $("[data-counter]", carousel);
  const dots = $$(".carousel-dot", carousel);
  const total = room.images.length;
  carouselState.set(roomId, { index: 0, total });

  function goTo(index) {
    const state = carouselState.get(roomId);
    state.index = (index + total) % total;
    track.style.transform = `translateX(-${state.index * 100}%)`;
    counter.textContent = `${state.index + 1} / ${total}`;
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === state.index));
  }

  $("[data-prev]", carousel).addEventListener("click", () => goTo(carouselState.get(roomId).index - 1));
  $("[data-next]", carousel).addEventListener("click", () => goTo(carouselState.get(roomId).index + 1));
  dots.forEach((dot) => dot.addEventListener("click", () => goTo(Number(dot.dataset.dot))));

  /* Swipe and drag support */
  let startX = null;
  let deltaX = 0;
  let dragging = false;

  carousel.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    deltaX = 0;
    dragging = true;
    track.style.transition = "none";
  });
  carousel.addEventListener("pointermove", (e) => {
    if (!dragging || startX === null) return;
    deltaX = e.clientX - startX;
    const base = -carouselState.get(roomId).index * carousel.clientWidth;
    track.style.transform = `translateX(${base + deltaX}px)`;
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    track.style.transition = "";
    const threshold = Math.max(40, carousel.clientWidth * 0.15);
    if (deltaX <= -threshold) goTo(carouselState.get(roomId).index + 1);
    else if (deltaX >= threshold) goTo(carouselState.get(roomId).index - 1);
    else goTo(carouselState.get(roomId).index);
    startX = null;
    deltaX = 0;
  }
  carousel.addEventListener("pointerup", endDrag);
  carousel.addEventListener("pointercancel", endDrag);
  carousel.addEventListener("pointerleave", endDrag);

  /* Keyboard support when carousel is focused */
  carousel.tabIndex = 0;
  carousel.setAttribute("aria-roledescription", "carousel");
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(carouselState.get(roomId).index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(carouselState.get(roomId).index + 1); }
  });
}

/* ---------- Card booking controls ---------- */
function initCardControls(card) {
  const roomId = card.dataset.roomId;
  const room = roomById(roomId);
  const checkInInput = $("[data-checkin]", card);
  const checkOutInput = $("[data-checkout]", card);
  const qtyEl = $("[data-qty]", card);
  const decBtn = $("[data-dec]", card);
  const incBtn = $("[data-inc]", card);
  const nightsEl = $("[data-nights]", card);
  const subtotalEl = $("[data-subtotal]", card);
  const errorEl = $("[data-date-error]", card);
  const selectBtn = $("[data-select]", card);

  function syncFromState() {
    const entry = selection.get(roomId);
    if (!entry) {
      qtyEl.textContent = "1";
      decBtn.disabled = true;
      nightsEl.textContent = "Select this room to see your nights";
      subtotalEl.textContent = "";
      errorEl.hidden = true;
      selectBtn.textContent = "Select Room";
      selectBtn.classList.remove("is-selected");
      card.classList.remove("is-selected");
      return;
    }
    checkInInput.value = entry.checkIn;
    checkOutInput.value = entry.checkOut;
    qtyEl.textContent = String(entry.qty);
    decBtn.disabled = entry.qty <= 1;
    incBtn.disabled = entry.qty >= 10;
    const nights = nightsBetween(entry.checkIn, entry.checkOut);
    if (nights > 0) {
      nightsEl.innerHTML = `<strong>${nights}</strong> ${nights === 1 ? "night" : "nights"}`;
      subtotalEl.textContent = formatNaira(lineSubtotal(room, entry));
      errorEl.hidden = true;
    } else {
      nightsEl.textContent = "Check-out must be after check-in";
      subtotalEl.textContent = "";
      errorEl.textContent = "Please choose a check-out date after your check-in date.";
      errorEl.hidden = false;
    }
    selectBtn.textContent = "Selected · Tap to Remove";
    selectBtn.classList.add("is-selected");
    card.classList.add("is-selected");
  }

  function ensureEntry() {
    if (!selection.has(roomId)) {
      selection.set(roomId, {
        qty: 1,
        checkIn: checkInInput.value || todayPlus(7),
        checkOut: checkOutInput.value || todayPlus(9)
      });
    }
    return selection.get(roomId);
  }

  selectBtn.addEventListener("click", () => {
    if (selection.has(roomId)) {
      selection.delete(roomId);
      showToast(`${room.name} removed from your booking.`);
    } else {
      ensureEntry();
      showToast(`${room.name} added to your booking.`);
    }
    syncFromState();
    renderSummary();
  });

  decBtn.addEventListener("click", () => {
    const entry = ensureEntry();
    entry.qty = Math.max(1, entry.qty - 1);
    syncFromState();
    renderSummary();
  });
  incBtn.addEventListener("click", () => {
    const entry = ensureEntry();
    entry.qty = Math.min(10, entry.qty + 1);
    syncFromState();
    renderSummary();
  });

  checkInInput.addEventListener("change", () => {
    const entry = ensureEntry();
    entry.checkIn = checkInInput.value;
    if (entry.checkIn && (!entry.checkOut || entry.checkOut <= entry.checkIn)) {
      const next = parseDate(entry.checkIn);
      next.setDate(next.getDate() + 1);
      entry.checkOut = toISODate(next);
    }
    syncFromState();
    renderSummary();
  });
  checkOutInput.addEventListener("change", () => {
    const entry = ensureEntry();
    entry.checkOut = checkOutInput.value;
    syncFromState();
    renderSummary();
  });

  syncFromState();
}

/* ---------- Filters ---------- */
$("#filterBar").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-tab");
  if (!btn) return;
  $$(".filter-tab").forEach((t) => {
    t.classList.toggle("is-active", t === btn);
    t.setAttribute("aria-selected", t === btn ? "true" : "false");
  });
  const filter = btn.dataset.filter;
  let visible = 0;
  $$(".room-card", roomsGrid).forEach((card) => {
    const show = filter === "all" || card.dataset.category === filter;
    card.classList.toggle("is-hidden", !show);
    if (show) visible += 1;
  });
  roomsEmpty.hidden = visible > 0;
});

/* ---------- Booking summary ---------- */
function renderSummary() {
  const count = totalSelectedRooms();
  const total = grandTotal();

  selectedCountBadge.textContent = String(count);
  selectedCountBadge.classList.remove("pulse");
  void selectedCountBadge.offsetWidth;
  selectedCountBadge.classList.add("pulse");

  summaryCountEl.textContent = count === 1 ? "1 room" : `${count} rooms`;
  floatingCount.textContent = count === 1 ? "1 room selected" : `${count} rooms selected`;
  floatingTotal.textContent = formatNaira(total);
  floatingBar.hidden = count === 0;

  summaryEmpty.style.display = count === 0 ? "grid" : "none";
  summaryTotalRow.hidden = count === 0;
  grandTotalEl.textContent = formatNaira(total);

  summaryList.innerHTML = "";
  selection.forEach((entry, id) => {
    const room = roomById(id);
    const nights = nightsBetween(entry.checkIn, entry.checkOut);
    const item = document.createElement("div");
    item.className = "summary-item";
    item.dataset.summaryId = id;
    item.innerHTML = `
      <div class="summary-item-head">
        <div>
          <h4>${room.name}</h4>
          <p>${room.category} · ${formatNaira(room.price)} per night</p>
        </div>
        <button class="remove-btn" data-remove aria-label="Remove ${room.name}">Remove</button>
      </div>
      <div class="summary-controls">
        <div class="control-field qty-wrap">
          <label>Rooms</label>
          <div class="qty-stepper">
            <button class="qty-btn" data-s-dec aria-label="Decrease quantity">−</button>
            <span class="qty-value">${entry.qty}</span>
            <button class="qty-btn" data-s-inc aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="control-field">
          <label>Check-in</label>
          <input type="date" data-s-checkin value="${entry.checkIn}" min="${todayPlus(0)}" />
        </div>
        <div class="control-field">
          <label>Check-out</label>
          <input type="date" data-s-checkout value="${entry.checkOut}" min="${todayPlus(1)}" />
        </div>
      </div>
      <div class="summary-meta">
        <span>${formatDate(entry.checkIn)} to ${formatDate(entry.checkOut)} · <strong>${nights} ${nights === 1 ? "night" : "nights"}</strong> · x ${entry.qty}</span>
        <span class="line-subtotal">${formatNaira(lineSubtotal(room, entry))}</span>
      </div>`;

    $("[data-remove]", item).addEventListener("click", () => {
      selection.delete(id);
      syncCard(id);
      renderSummary();
      showToast(`${room.name} removed from your booking.`);
    });
    $("[data-s-dec]", item).addEventListener("click", () => {
      entry.qty = Math.max(1, entry.qty - 1);
      syncCard(id);
      renderSummary();
    });
    $("[data-s-inc]", item).addEventListener("click", () => {
      entry.qty = Math.min(10, entry.qty + 1);
      syncCard(id);
      renderSummary();
    });
    $("[data-s-checkin]", item).addEventListener("change", (e) => {
      entry.checkIn = e.target.value;
      if (entry.checkIn && (!entry.checkOut || entry.checkOut <= entry.checkIn)) {
        const next = parseDate(entry.checkIn);
        next.setDate(next.getDate() + 1);
        entry.checkOut = toISODate(next);
      }
      syncCard(id);
      renderSummary();
    });
    $("[data-s-checkout]", item).addEventListener("change", (e) => {
      entry.checkOut = e.target.value;
      syncCard(id);
      renderSummary();
    });

    summaryList.appendChild(item);
  });

  updateWhatsAppPreview();
}

function syncCard(roomId) {
  const card = $(`.room-card[data-room-id="${roomId}"]`);
  if (!card) return;
  const entry = selection.get(roomId);
  const room = roomById(roomId);
  const checkInInput = $("[data-checkin]", card);
  const checkOutInput = $("[data-checkout]", card);
  const qtyEl = $("[data-qty]", card);
  const decBtn = $("[data-dec]", card);
  const incBtn = $("[data-inc]", card);
  const nightsEl = $("[data-nights]", card);
  const subtotalEl = $("[data-subtotal]", card);
  const errorEl = $("[data-date-error]", card);
  const selectBtn = $("[data-select]", card);

  if (!entry) {
    qtyEl.textContent = "1";
    decBtn.disabled = true;
    nightsEl.textContent = "Select this room to see your nights";
    subtotalEl.textContent = "";
    errorEl.hidden = true;
    selectBtn.textContent = "Select Room";
    selectBtn.classList.remove("is-selected");
    card.classList.remove("is-selected");
    return;
  }
  checkInInput.value = entry.checkIn;
  checkOutInput.value = entry.checkOut;
  qtyEl.textContent = String(entry.qty);
  decBtn.disabled = entry.qty <= 1;
  incBtn.disabled = entry.qty >= 10;
  const nights = nightsBetween(entry.checkIn, entry.checkOut);
  if (nights > 0) {
    nightsEl.innerHTML = `<strong>${nights}</strong> ${nights === 1 ? "night" : "nights"}`;
    subtotalEl.textContent = formatNaira(lineSubtotal(room, entry));
    errorEl.hidden = true;
  } else {
    nightsEl.textContent = "Check-out must be after check-in";
    subtotalEl.textContent = "";
    errorEl.hidden = false;
  }
  selectBtn.textContent = "Selected · Tap to Remove";
  selectBtn.classList.add("is-selected");
  card.classList.add("is-selected");
}

/* ---------- WhatsApp message ---------- */
function guestValues() {
  return {
    name: $("#guestName").value.trim(),
    email: $("#guestEmail").value.trim(),
    phone: $("#guestPhone").value.trim(),
    requests: $("#guestRequests").value.trim()
  };
}

function buildWhatsAppMessage() {
  const guest = guestValues();
  const lines = [];
  lines.push("*NEW RESERVATION - DIAMOND HOTEL (OTA, OGUN STATE)*");
  lines.push("");
  lines.push("*Guest Details:*");
  lines.push(`- Name: ${guest.name}`);
  lines.push(`- Email: ${guest.email}`);
  lines.push(`- Phone: ${guest.phone}`);
  lines.push("");
  lines.push("*Booked Rooms:*");
  let index = 1;
  selection.forEach((entry, id) => {
    const room = roomById(id);
    const nights = nightsBetween(entry.checkIn, entry.checkOut);
    lines.push(`${index}. ${room.name} (${room.category}) x ${entry.qty}`);
    lines.push(`   Check-in: ${formatDate(entry.checkIn)} | Check-out: ${formatDate(entry.checkOut)} (${nights} Days/Nights)`);
    lines.push(`   Rate: ${formatNaira(room.price)}/night | Subtotal: ${formatNaira(lineSubtotal(room, entry))}`);
    index += 1;
  });
  lines.push("");
  lines.push(`*Total Amount:* ${formatNaira(grandTotal())}`);
  lines.push(`*Special Requests:* ${guest.requests || "None"}`);
  return lines.join("\n");
}

function updateWhatsAppPreview() {
  if (selection.size === 0) {
    waPreview.textContent = "Select a room to preview your message.";
    return;
  }
  const guest = guestValues();
  const previewGuest = {
    name: guest.name || "[Guest Full Name]",
    email: guest.email || "[Guest Email]",
    phone: guest.phone || "[Guest Phone]",
    requests: guest.requests || "None"
  };
  const savedName = $("#guestName").value;
  const savedEmail = $("#guestEmail").value;
  const savedPhone = $("#guestPhone").value;
  const savedRequests = $("#guestRequests").value;
  $("#guestName").value = previewGuest.name;
  $("#guestEmail").value = previewGuest.email;
  $("#guestPhone").value = previewGuest.phone;
  $("#guestRequests").value = previewGuest.requests === "None" ? "" : previewGuest.requests;
  waPreview.textContent = buildWhatsAppMessage();
  $("#guestName").value = savedName;
  $("#guestEmail").value = savedEmail;
  $("#guestPhone").value = savedPhone;
  $("#guestRequests").value = savedRequests;
}

["guestName", "guestEmail", "guestPhone", "guestRequests"].forEach((id) => {
  $("#" + id).addEventListener("input", updateWhatsAppPreview);
});

/* ---------- Guest form validation + WhatsApp submit ---------- */
function setFieldError(inputId, errorId, hasError) {
  const input = $("#" + inputId);
  const error = $("#" + errorId);
  input.classList.toggle("has-error", hasError);
  input.setAttribute("aria-invalid", hasError ? "true" : "false");
  error.hidden = !hasError;
  return !hasError;
}

function validateGuestForm() {
  const guest = guestValues();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(guest.email);
  const phoneDigits = guest.phone.replace(/\D/g, "");
  const phoneOk = phoneDigits.length >= 7 && phoneDigits.length <= 15;

  const nameOk = setFieldError("guestName", "errorName", guest.name.length < 3);
  const emailValid = setFieldError("guestEmail", "errorEmail", !emailOk);
  const phoneValid = setFieldError("guestPhone", "errorPhone", !phoneOk);
  return nameOk && emailValid && phoneValid;
}

$("#guestForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const formError = $("#formError");
  formError.hidden = true;

  if (selection.size === 0) {
    formError.textContent = "Please select at least one room before booking. Scroll up to the rooms section to choose your stay.";
    formError.hidden = false;
    showToast("Please select a room first.");
    return;
  }

  let invalidDates = false;
  selection.forEach((entry) => {
    if (nightsBetween(entry.checkIn, entry.checkOut) <= 0) invalidDates = true;
  });
  if (invalidDates) {
    formError.textContent = "One or more rooms have invalid dates. Please make sure every check-out date is after its check-in date.";
    formError.hidden = false;
    showToast("Please fix your dates before booking.");
    return;
  }

  if (!validateGuestForm()) {
    formError.textContent = "Please complete the highlighted guest details so we can confirm your reservation.";
    formError.hidden = false;
    showToast("Please complete your guest details.");
    return;
  }

  const message = buildWhatsAppMessage();
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  showToast("Opening WhatsApp with your booking ready to send.");
  window.open(url, "_blank", "noopener");
});

/* ---------- Header, menu, reveal, misc ---------- */
const header = $("#siteHeader");
window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 40);
}, { passive: true });
header.classList.toggle("is-scrolled", window.scrollY > 40);

const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
$$(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  mainNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$(".reveal").forEach((el) => observer.observe(el));

$("#year").textContent = String(new Date().getFullYear());

/* Init */
renderRooms();
renderSummary();
