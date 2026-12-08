# Diamond Hotel · Ota

Ultra-modern, responsive booking website for **Diamond Hotel** in Ota, Ogun State, Nigeria.

## Features

- Full-bleed hero with smooth scroll to rooms and a sticky header with a live selected rooms badge
- 8 rooms across Standard, Deluxe, Executive and Presidential/Royal Suite categories
- Category filter tabs: All Rooms, Standard, Deluxe, Executive, Presidential/Royal Suite
- Interactive photo carousel on every room card with arrows, swipe and drag support, pagination dots, counter and photo labels (4 angles per room)
- Room quantity steppers plus check-in and check-out date pickers with automatic nights and subtotal calculation
- Live booking summary with editable quantities and dates, remove controls and a grand total in Nigerian Naira
- Guest information form with validation for name, email and phone
- Direct WhatsApp booking to +1 (301) 305-4910 via `https://wa.me/13013054910?text=...` using the exact reservation message format, with a live message preview

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

No build step or dependencies are required. Open `index.html` directly or serve the folder with any static server.

## Structure

- `index.html` - page structure and content
- `styles.css` - design system, layout and animations
- `app.js` - rooms data, carousels, booking state and WhatsApp integration
- `assets/` - hotel photography
