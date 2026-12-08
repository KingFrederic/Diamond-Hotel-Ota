# Diamond Hotel · Ota

A responsive, static booking website for Diamond Hotel in Ota, Ogun State, Nigeria.

## Features

- Sticky navigation, live room count, and a full-bleed hero
- Eight example room types with category filters and four-slide galleries
- Carousel arrows, pagination, keyboard controls, and touch or drag support
- Per-room dates and quantities, calendar-day night counts, and a live booking summary in Nigerian Naira
- Guest detail validation and a preformatted WhatsApp message to +1 (301) 305-4910
- Responsive layouts, locally hosted fonts, reduced-motion support, and accessible form labels

## Before launch

The room names, prices, capacities, sizes, amenities, and descriptions are **sample content**, not confirmed hotel information. Update the `ROOMS` array in `app.js` with the hotel's actual details and rates.

The images are **AI-generated illustrations**, not photographs of Diamond Hotel. Several gallery slides are crops of an illustration rather than separate camera angles. Replace the files in `assets/` with licensed, verified hotel photography, including three or four distinct views for each room, before publishing.

This is a client-side enquiry flow, not a reservation or payment system. WhatsApp opens with a draft message for the guest to send; the hotel must confirm availability, rates, and the reservation.

## Run locally

No build step or runtime dependencies are needed. From the project directory, run:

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

The test dependency is only needed for development, not for running the website.

## Structure

- `index.html` - page structure and content
- `styles.css` - layout, design system, and animations
- `app.js` - example rooms, galleries, booking state, and WhatsApp integration
- `assets/` - illustrative images and locally hosted fonts
- `tests/` - booking and validation regression tests
