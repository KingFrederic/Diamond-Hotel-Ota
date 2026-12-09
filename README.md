# Sing @ Diamond International Hotel & Suites

A responsive, static website for Sing @ Diamond International Hotel & Suites in Ota, Ogun State, Nigeria.

## Features

- Hotel information and a responsive navigation with an enquiry count
- Six room types from the hotel's promotional sign: Semi Standard, Standard, Semi Deluxe, Deluxe, Comfort Suite and Presidential
- Category filters plus four-slide room galleries with arrows, pagination, keyboard and swipe/drag support
- Per-room check-in/check-out dates, quantities, calendar-day night counts and a live stay-enquiry summary
- Guest detail validation and a prefilled WhatsApp enquiry to **+234 808 460 4180**
- Hotel contact links for calls, email, Instagram and directions
- Responsive layouts, locally hosted fonts, reduced-motion support and accessible form labels

## Hotel details used

- **Name:** Sing @ Diamond International Hotel & Suites
- **Motto:** Where Elegance Meets Comfort
- **Address:** Behind Cannaland Ark, 7 Acres, Idiroko Road, Ota, Ogun State
- **Phone / WhatsApp:** +234 808 460 4180
- **Email:** singdiamondinternationalhotel@gmail.com
- **Instagram:** @singdiamondinternationalhotel
- **Facebook:** Sing Diamond
- **Hotel highlights shown on the sign:** Free Wi-Fi, 24/7 power supply and gift shop. The sign's photo collage also shows a swimming pool.

## Before launch

Rates, room features, capacities and availability were not provided, so the site does not invent or publish them. Each room type is marked **Rate on request**, and enquiries ask the hotel to confirm a price and availability. If confirmed rates become available, add them to the corresponding `price` in the `ROOMS` array in `app.js`; the live per-night, subtotal and total display will then calculate automatically.

`assets/hotel-sign.jpeg` is the hotel-sign photo supplied for this update. Existing room-gallery images are illustrative previews, not verified photographs of these room types. Replace them with licensed, current hotel photography before publishing if available.

This is a client-side enquiry flow, not a reservation or payment system. WhatsApp opens with a draft message for the guest to send; the hotel must confirm the stay.

## Run locally

No build step or runtime dependencies are needed to run the website. From the project directory, run:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Any static file server can host the site.

## Tests

With Node.js 18 or newer installed:

```bash
npm install
npm test
```

`jsdom` is used only for development tests, not for running the website.

## Structure

- `index.html` — page structure and hotel content
- `styles.css` — responsive visual system and animations
- `app.js` — room types, galleries, date handling, enquiry state and WhatsApp integration
- `assets/` — hotel photo, illustrative room images and locally hosted fonts
- `tests/` — booking and validation regression tests
