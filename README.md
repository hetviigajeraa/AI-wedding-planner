# Heritage & Harmony

[![checks](https://github.com/hetviigajeraa/AI-wedding-planner/actions/workflows/checks.yml/badge.svg)](https://github.com/hetviigajeraa/AI-wedding-planner/actions/workflows/checks.yml)

A wedding planner for couples who are bringing two cultures together.

![Heritage and Harmony home page](docs/screenshots/home.webp)

Heritage & Harmony is a wedding planning platform for **cross-cultural Indian weddings**, where two families bring different communities, rituals, cuisines and expectations. It helps a couple plan everything in one place: rituals, guests, budget, timeline and destination. It also includes a set of rule-based "intelligence" engines that suggest how to blend both cultures.

| Rituals and cultural fusion | Budget |
|---|---|
| ![Rituals and cultural fusion](docs/screenshots/rituals.webp) | ![Budget](docs/screenshots/budget.webp) |
| **Guests and RSVP** | **Timeline** |
| ![Guests and RSVP](docs/screenshots/guests.webp) | ![Timeline](docs/screenshots/timeline.webp) |

## The problem

A Parsi and Punjabi wedding, or a Gujarati and Tamil one, has two sets of rituals, foods and family expectations. General planning tools handle a guest list and a budget, but not which ceremonies fit together or who officiates each one.

## Features

**For couples**
- **Couple dashboard** with a wedding profile for both partners and their communities
- **Rituals & cultural fusion**: plan ceremonies from both traditions side by side
- **Guest management**: RSVP status, bride/groom/joint side, meal preference (incl. Jain, vegan, halal), accommodation, plus-ones and table assignment
- **Budget management**: planned vs actual spend across categories (venue, catering, décor, outfits & jewellery, rituals…), paid status and due dates, in INR
- **Timeline**: multi-day event schedule
- **Destination discovery**: Udaipur, Jaipur, Goa, Kerala
- **Wedding concierge**: a rule-based chat assistant that answers questions about rituals, cultures, vendors, budget, guests and destinations by keyword matching

**Planning intelligence (rule-based)**

The "AI Board" is powered by deterministic engines in `server/services/aiEngines.js`, built on a cultural knowledge base (music, colours, signature food, key rituals and officiant for each community):
- Cultural Fusion engine · Ritual Intelligence · Family Harmony
- Smart Vendor matching · Budget & Timeline Optimizer · Digital Wedding Twin

These are hand-written rules, not machine-learning or LLM models.

**For admins**
- Admin dashboard for enquiries, consultations, vendors, destinations and users (role-based access)

**Website**
- Luxury marketing site with service pages (complete planning, destination weddings, cross-cultural, traditional ceremonies, venue selection, décor, photography & film, entertainment, guest experience), plus smooth scrolling and cinematic animations

## Architecture

```mermaid
flowchart LR
  C[React app] -->|JWT| API[Express API]
  API --> E[Rule-based engines<br/>and concierge]
  E --> K[Cultural knowledge base]
  API --> M[(MongoDB)]
  API -.->|MongoDB not running| J[(Local JSON file)]
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 4, Framer Motion, GSAP, Lenis, Axios, Lucide |
| Backend | Node.js, Express 5, JWT auth, bcryptjs |
| Database | MongoDB via Mongoose, with an automatic fallback to a local JSON file store when MongoDB isn't available |

## Project structure
```
client/                React app (pages, components/{budget,guests,rituals,timeline,destinations,portal})
server/
  routes/              auth, wedding, rituals, vendors, budget, guests, timeline, destinations, enquiries, admin, ai, concierge
  models/              User, WeddingProfile, Ritual, Vendor, Budget, Guest, Timeline, Destination, Enquiry, Consultation
  services/            aiEngines.js (rule-based engines), conciergeEngine.js
  seeds/seedData.js    demo data
  verify_*.js          end-to-end API flow checks
```

## Getting started
```bash
# API
cd server
npm install
cp .env.example .env     # MONGODB_URI, JWT_SECRET, CLIENT_URL, PORT
npm run dev              # http://localhost:5000  (uses the local JSON store if MongoDB isn't running)

# Client
cd client
npm install
npm run dev              # http://localhost:5173  (VITE_API_URL defaults to http://localhost:5000/api)
```
`npm test` in `server/` runs the API checks against a running server, and `verify_*.js` check each flow the same way. `JWT_SECRET` is required in production. The demo accounts come from the seed data and are for local use only.

## Next steps

- Move the flow checks into an automated test suite
- Let families comment on and approve plans
- Vendor accounts with real availability

## Credits
- Imagery in `client/src/assets/` is used for demonstration. Third-party images keep their original licenses.
- Fonts: Cinzel (Google Fonts, SIL OFL).

## Author

**Hetvi Gajera** · [Portfolio](https://hetvi-gajera.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/hetvi-gajera-687953258/) · [GitHub](https://github.com/hetviigajeraa)

## License
[MIT](LICENSE) © 2026 Hetvi Gajera. This covers the source code only.
