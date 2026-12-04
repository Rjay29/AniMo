<div align="center">

<img src="frontend/shared/assets/logo.png" alt="AniMo logo" width="120" />

# AniMo local marketplace demo

> A full-stack local marketplace prototype for browsing sample product listings and seller profiles, exploring recipes and meal kits, recording test orders, and managing the demo from a private admin dashboard.

> Note: the logo is not finished yet.

![HTML5](https://img.shields.io/badge/Frontend-HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/Frontend-CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/Frontend-JavaScript-F7DF1E?logo=javascript&logoColor=111827)
![Node.js](https://img.shields.io/badge/Backend-Node.js%2022.13%2B-339933?logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![Dependencies](https://img.shields.io/badge/npm%20packages-0-brightgreen)

</div>

---

## About

AniMo is a responsive Filipino marketplace prototype built with HTML, CSS, browser JavaScript, Node.js, and built-in SQLite. Catalog and seller details may be illustrative or seller-submitted and are not independently verified. Visitors can browse without signing in; checkout records orders but does not process payment or arrange fulfillment.

---

## Accounts and demo flows

- **Guest:** opening `http://127.0.0.1:8000` goes straight to AniMo Home. Anyone can browse products, farmers, recipes, meal kits, and the local map. Opening the cart, checkout, profile, chat, or farmer dashboard redirects to the sign-in page first.
- **Buyer:** browse listings, register with name and username, optionally add a profile picture, verify an email or Philippine mobile OTP, accept the Terms, and consent to the Privacy Notice before the contact is sent for verification.
- **Farmer:** submit a seller name, location, specialty, optional profile and self-declared applicant type. An administrator reviews the profile before the account can sign in. The current registration no longer collects government ID, home-address proof, bank proof, or accreditation documents.
- **Farmer dashboard:** create product/recipe/meal-kit submissions, edit stock/listings, mark order records complete, and chat. New submissions remain hidden until an admin approves them.
- **Admin:** review seller profiles and listing submissions, manage catalog records and order status, and edit assistant help data. Profile approval does not independently verify identity or credentials.
- **Profiles:** signed-in users can edit their profile name, upload or remove a profile picture, and see their orders.

Email OTPs are sent through Resend; SMS OTPs are sent and verified through Firebase Authentication with Google's anti-abuse challenge. Both require provider configuration described below; no code is shown in the browser. Firebase phone sign-in creates or uses a Firebase Authentication account that may remain even if AniMo registration is not completed. Order statuses, reviews, and order counts are app records, not independent proof of a real transaction or delivery.

Readable [Terms and Conditions, Privacy Notice, and Cookie Policy](http://127.0.0.1:8000/pages/legal/legal.html) are available from the site footer and registration form. Registration requires explicit Privacy Notice consent before sending a contact for OTP and separate Terms acceptance before account creation. Checkout asks for consent before an order or saved address is stored. The site uses only its necessary seven-day login cookie; it has no analytics or advertising cookies. The policy notes that this project has no identified legal operator or public privacy contact; those details and legal review are required before public launch.

The first server start seeds 25 sample seller profiles, 155 sample product listings, 20 recipes, 15 meal kits, and AniMo assistant FAQ records. The `jev`/`austin` sample chat is associated with order records when those demo accounts and records are present. Seeding is idempotent.

### Local implementation boundaries

- Checkout records orders and supports COD, BPI/BDO transfer, and InstaPay/e-wallet **as preferences only**. No bank, e-wallet, or payment provider is contacted and no payment is processed.
- The order record shows ₱45 for delivery and ₱0 for pickup; AniMo does not collect that amount or arrange delivery. No separate AniMo platform or handling fee is added to the order record. Confirm any actual price, delivery cost, tax, and fulfillment directly with the seller.
- The local map is shown on the Home page and also has its own page (**Local map** in the navigation bar, `frontend/pages/local-map/`). Both use the same shared code (`frontend/shared/js/local-map.js`, `frontend/shared/css/local-map.css`). It uses Leaflet, OpenStreetMap tiles, Nominatim geocoding, and OSRM road routes. Map searches, seller pins, current location, and directions are limited to Philippine bounds. Public map services require an internet connection and are subject to their usage policies; this is not a courier booking or delivery guarantee. No map API key is needed.
- Farmer profile approval is a manual local workflow, not an external identity, government, accreditation, or banking validation.
- There is no courier booking or delivery tracking. Sellers/admins can change order-record statuses; these are not independently verified as delivery. Chats are stored locally and refresh by polling.
- This is not a production deployment. Production use still needs HTTPS, a named legal operator and privacy contact, legal/privacy review, production-grade rate limiting and monitoring, backups, documented retention/deletion, and deployment security review. This prototype does not have self-service account deletion or an automatic retention schedule.

---

## How to run

### Requirements

- **Node.js 22.13+** (needs the built-in `node:sqlite` module)
- A modern browser (Chrome, Edge, Firefox, Safari)
- ✅ No npm packages. Nothing to `npm install`.
- Optional: a free Google Gemini API key for generated assistant answers (see [AI assistant (Google Gemini)](#ai-assistant-google-gemini)).

### Start the server

**1.** Open a terminal in the project folder and create your local settings file from the example:

<details open>
<summary><b>🪟 Windows (PowerShell)</b></summary>

```powershell
Copy-Item .env.example .env
```

</details>

<details>
<summary><b>🍎 macOS / 🐧 Linux</b></summary>

```bash
cp .env.example .env
```

</details>

Open `.env` in your editor and fill in a private admin username and a password of **12+ characters**. Add the Resend and Firebase values below to enable real OTP delivery. `GEMINI_API_KEY` remains optional. See [Environment variables](#environment-variables) for every setting.

**2.** Start the server from the project folder:

<details open>
<summary><b>🪟 Windows (PowerShell)</b></summary>

```powershell
node backend/server.js
```

</details>

<details>
<summary><b>🍎 macOS / 🐧 Linux</b></summary>

```bash
node backend/server.js
```

</details>

The server finds `frontend/`, `data/`, and `.env` from its own location, so it also works when started from another folder (for example `cd backend` then `node server.js`).

The admin settings are optional for browsing, but without them there is no administrator account.

**3.** Open **http://127.0.0.1:8000**. The server starts at AniMo Home.

**4.** To use the admin dashboard, copy the private administrator URL printed in the terminal:

```text
Private administrator sign-in: http://127.0.0.1:8000/control/<random code>
```

Open it and sign in with the configured admin credentials. The URL changes every time the server restarts. Do not expose the development server to the internet.

**5.** Stop the server with **Ctrl+C**.

> **Tip:** Never open `index.html` or any page directly as a `file://` URL. Login, profiles, the catalog, and all database APIs need the Node.js server running.

<details>
<summary><b>🔁 Already initialized the database without admin settings?</b></summary>

Set both admin settings (in `.env` or the terminal) and restart. The admin account is created on startup. If that username was previously registered as a customer, pick a different admin username. If the admin account already exists, restarting with a different `ANIMO_ADMIN_PASSWORD` does **not** change its password.

</details>

### AI assistant (Google Gemini)

The assistant (the chat button on every page) does two things: it **generates recipes** and **answers questions about using AniMo** (ordering, cart, checkout, accounts, farmers, chat, reviews, meal kits, the local map). Anything else gets a short, polite refusal.

It always has built-in AniMo catalog/help answers and exact-match Assistant Data answers. For generated answers, add a free Google Gemini API key:

1. Sign in at [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Put it in `.env`: `GEMINI_API_KEY=your-key` (create `.env` from `.env.example` if you haven't).
3. Restart the server. The terminal shows `AI assistant: Google Gemini enabled (model gemini-3.5-flash-lite).`

Without a key, or when Gemini fails or is busy, the server still runs and the assistant uses its built-in answers. The chat header then shows `AI offline · set GEMINI_API_KEY` (or `AI busy` when the free usage limit is reached). Guests can use the assistant; each visitor is limited to 8 messages per minute, and messages are capped at 500 characters.

### Email and phone OTP setup

OTP delivery is not simulated. Registration fails closed with a setup message until its provider is configured.

1. In Resend, create an API key and verify the sender domain/address. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in the private `.env` file. The server calls Resend directly; the key is never sent to the browser.
2. In Firebase, create a Web App, enable Phone Number sign-in, set SMS regions/limits, and configure reCAPTCHA and authorized domains. Firebase does not support phone authentication from `localhost`; real SMS testing requires an authorized non-local domain. This prototype's server binds only to `127.0.0.1` and is not a public deployment, so real SMS delivery cannot be verified from this local build.
3. Set `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, and `FIREBASE_APP_ID` from that Firebase Web App in `.env`. The web API key is public Firebase client configuration, not an admin credential; restrict it to the needed Firebase Authentication APIs and appropriate websites. Never put a Firebase service-account key in the frontend.
4. Restart the server. Email codes expire in 10 minutes; outstanding OTP challenges are invalidated by a server restart. Firebase controls SMS delivery and verification. The server limits OTP requests by IP/contact and verification attempts. Provider quotas, SMS pricing, region rules, and delivery are controlled by Resend/Firebase.

### Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `ANIMO_ADMIN_USERNAME` | (none) | Administrator username (3–32 letters, numbers, `.`, `_`, `-`) |
| `ANIMO_ADMIN_PASSWORD` | (none) | Administrator password, 12+ characters |
| `PORT` | `8000` | Server port (always bound to `127.0.0.1`) |
| `GEMINI_API_KEY` | (none) | Google Gemini API key for the assistant. Read only by the server |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model name (letters, numbers, `.` and `-` only) |
| `RESEND_API_KEY` | (none) | Resend server API key for email OTP delivery |
| `RESEND_FROM_EMAIL` | (none) | Verified Resend sender address |
| `FIREBASE_API_KEY` | (none) | Firebase web API key used for phone authentication |
| `FIREBASE_AUTH_DOMAIN` | (none) | Firebase web app auth domain |
| `FIREBASE_PROJECT_ID` | (none) | Firebase project ID |
| `FIREBASE_APP_ID` | (none) | Firebase web app ID |

**How `.env` works:** on startup, `backend/server.js` loads `.env` from the project root (the folder with `README.md` and `.env.example`, not `backend/`) if it exists; the server also starts without it. Variables already set in the terminal take precedence over `.env`. `ANIMO_ADMIN_USERNAME` and `ANIMO_ADMIN_PASSWORD` only set the admin password the **first** time that admin account is created; changing the password in `.env` later does not change an existing admin's password.

---

## 📸 Screenshots

| Home (mobile) | Marketplace (mobile) | Meal kits (tablet) |
|---------------|----------------------|--------------------|
| <img src="docs/screenshots/home-mobile.png" alt="AniMo Home page on a phone" width="240" /> | <img src="docs/screenshots/marketplace-mobile.png" alt="AniMo Marketplace on a phone" width="240" /> | <img src="docs/screenshots/meal-kits-tablet.png" alt="AniMo meal kits on a tablet" width="240" /> |

| AniMo Assistant |
|-----------------|
| <img src="docs/screenshots/home-current.png" alt="AniMo Assistant chat panel open on the Home page" width="600" /> |

More layout screenshots are in [`docs/screenshots/`](docs/screenshots/).

---

## 📁 Project Structure

```text
AniMo/
├── backend/
│   └── server.js           # Node.js server: pages, APIs, auth, OTP, maps, assistant, seeding
├── frontend/               # Web root: the only folder the server serves by URL
│   ├── index.html          # Redirects to AniMo Home
│   ├── admin/              # Administrator dashboard (served only at the private /control/<code> URL)
│   │   ├── index.html
│   │   ├── admin.css
│   │   └── admin.js
│   ├── pages/              # Site pages, one folder each (html/css/js):
│   │                       #   home, marketplace, product-details, farmers, farmer-profile,
│   │                       #   recipe-discovery, recipe-details, recipe-packages, package-details,
│   │                       #   local-map, cart, checkout, chat, login, register, profile, about,
│   │                       #   farmer-dashboard, legal
│   └── shared/
│       ├── css/            # Global styles, components, navbar, footer
│       ├── js/             # API client, cart, navigation + assistant, policies, local map, reviews, theme, catalog data
│       └── assets/         # Logo, icons, and listing/profile photos by category
├── data/                   # SQLite databases and demo seed data (private, not served)
├── docs/
│   └── screenshots/        # Layout screenshots
├── development-days/       # Learning snapshots from HTML-only to the connected app
├── .env.example            # Settings template; copy to .env in this folder (.env is ignored by Git)
└── README.md

Website URLs match the paths inside `frontend/`: `frontend/pages/home/home.html` is served at `/pages/home/home.html`.
```

---

## 💾 Data Storage

The databases are **not tracked in Git**. On first run the server creates three separate databases in `data/` and seeds them with the demo catalog and assistant knowledge:

| File | Contents |
|------|----------|
| `users.sqlite` | Accounts (scrypt password hashes), profiles (name, picture, contact, consent versions/timestamps), sessions, OTP challenges, farmer applications, orders (payment label, delivery coordinates, consent timestamp), chats, and reviews |
| `listings.sqlite` | Products, farmers, recipes, meal kits, image paths, listing owner and review status, seed settings |
| `ai.sqlite` | Assistant knowledge entries and cached map search locations |

Also in `data/`:

- `catalog-image-map.json` and `expanded-demo-data.js`: demo catalog seed data (tracked in Git; the server needs them to start).

Notes:

- SQLite may also create `*.sqlite-shm` and `*.sqlite-wal` files while running. This is normal; they belong to the database and are not tracked either.
- **Back up** by stopping the server, then copying the whole `data/` folder.
- **Start fresh** by stopping the server, then deleting `data/*.sqlite*` (all `.sqlite`, `-shm`, and `-wal` files together). The next start creates and seeds new databases. Your accounts, orders, and chats are lost, so back up first if you need them.
- ⚠️ `data/` contains personal information (orders, contacts, and account data). **Keep it private.** Older local databases may still have farmer document uploads; current registration no longer requests them.

Uploaded catalog/profile images are validated and saved as files beneath their matching `frontend\shared\assets\` subfolders. Existing local visuals are organized under `frontend\shared\assets\`: brand/profile photos at the root and categorized `icons\`, `marketplace\`, `farmers\`, `recipes\`, and `meal_kits\` folders. The Home map loads Leaflet from unpkg and map data/tiles from OpenStreetMap-compatible services; these are the only required third-party map assets/services.

---

## 🛠️ Admin Dashboard

Start the server with the admin variables set, open the **private administrator URL printed in the terminal** (`/control/<random code>`), and sign in. The old `/admin/` address no longer works. While you are signed in as the administrator, the **Admin dashboard** button in the navbar also opens it.

| Tool | What you can do |
|------|-----------------|
| 📦 Listings | Add, edit, and remove products, farmers, recipes, and meal kits; upload listing photos |
| ✅ Listing review | Approve or reject listings submitted by farmers |
| 🧑‍🌾 Farmer applications | Review seller-submitted profile details, then approve or reject the application. This is not external identity verification. |
| 🧾 Orders | Change order and delivery status |
| 🤖 Assistant data | Add, edit, enable, or remove the assistant's knowledge entries |

Customer profile pictures are managed by users on their own profile page and saved in `frontend/shared/assets/profiles/`.

---

## 🏗️ Tech Stack

- **Backend:** Node.js (built-in HTTP server, `node:sqlite`, `node:crypto`), no npm packages
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Data Storage:** SQLite (`users.sqlite`, `listings.sqlite`, `ai.sqlite`)
- **Auth:** scrypt password hashing, hashed session tokens in `HttpOnly` cookies, Resend email OTP, Firebase phone OTP, same-origin checks, and OTP rate limits
- **Maps:** Leaflet with OpenStreetMap tiles, Nominatim geocoding, and OSRM routing (no API key)
- **Assistant:** local knowledge answers, optional [Google Gemini API](https://ai.google.dev/gemini-api/docs) (REST, called with Node's built-in `fetch`)

---

## Security Notes

- Passwords are **hashed**, not reversibly encrypted, with a random salt per user.
- Repeated failed sign-ins are temporarily locked out.
- The admin dashboard is only reachable through a random `/control/<code>` URL that changes on every restart, and only for the administrator account.
- New farmer applications collect profile details only; they do not collect identity, address, bank, or accreditation documents.
- The server binds only to `127.0.0.1` and is meant for **local development and demos**.
- 🚫 **Do not expose this server to the internet.** OTP limits are process-local, and this prototype has no production hosting, monitoring, backup, account deletion, or retention service. A public deployment needs HTTPS, secure hosting, durable rate limiting, backups, monitoring, operational response plans, and reviewed security/privacy work.
- Checkout records demo orders and **does not process payments**.
- The Resend API key stays server-side. Firebase's web API key is public client configuration; restrict it to the required Firebase Authentication APIs and websites, and never expose service-account credentials.
- The Gemini API key stays on the server: it is read from `.env` (or the terminal), sent only to Google in a request header, and never included in pages, browser scripts, or logs.
- When a key is set, each assistant question, recent chat turns, and matching catalog/help snippets are sent to Google. Account details (names, emails, addresses, orders) are never sent. On the **free tier, Google may use this content to improve its products**, so the chat panel asks users not to type personal information.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Cannot find module 'node:sqlite'` | Upgrade to Node.js 22.13 or newer |
| Login or profile pages don't work | Use `http://127.0.0.1:8000`, not a `file://` path |
| Can't find the admin dashboard | Use the `Private administrator sign-in` URL printed in the terminal; `/admin/` is no longer used |
| Admin URL stopped working | It changes on every restart; copy the new one from the terminal |
| Can't sign in as admin | Set both admin settings in `.env` (or the terminal) before `node backend/server.js`; password must be 12+ characters. If the admin already existed, its original password still applies |
| Server stops with an admin username error | That username already belongs to a customer account; choose another |
| Farmer can't sign in | An admin must approve the farmer application first |
| OTP says provider is not configured | Set the Resend sender/key or all Firebase web-app values in `.env`, verify sender/domain and Firebase phone-auth/reCAPTCHA settings, then restart |
| OTP provider rejects a request | Check the provider's domain/authorized-host setup, Firebase SMS region/quota and billing settings, and Resend sender verification. AniMo does not reveal provider credentials in the browser |
| Assistant shows `AI offline · set GEMINI_API_KEY` | No key is set. Add `GEMINI_API_KEY` to `.env` and restart (optional; built-in answers still work) |
| Key is set but the assistant stays offline | The key is invalid or revoked. The terminal shows `Gemini error 400` or `403`; create a new key in Google AI Studio and restart |
| Assistant shows `AI busy` | Gemini returned 429 (free usage limit reached). Wait a minute and try again |
| Map is blank or search fails | The map needs an internet connection for OpenStreetMap tiles, search, and routes |
| Port 8000 in use | Stop the other process, or set `PORT` to another number, then restart |
| Data is broken or you want a clean demo | Stop the server, delete `data/*.sqlite*`, then start it again to recreate the seeded databases |

---

## Git Hygiene

- `.env` is listed in `.gitignore`, so local settings files are not committed. Check with `git check-ignore .env`.
- The SQLite databases (`data/*.sqlite*`) are **no longer tracked**. Each computer keeps its own local databases, which the server creates on first run. They contain password hashes, sessions, contacts, and orders, so never commit them. Copies pushed earlier remain in Git history.
- ⚠️ **Back up `data/` before pulling the commit that untracked the databases.** When Git applies that change it deletes the tracked database files from your working folder. Stop the server, copy `data/` somewhere outside the repo, pull, then copy your `*.sqlite` files back (or skip that and let the server create fresh ones).
- Uploaded personal files are ignored too: `data/farmer-documents/`, `frontend/shared/assets/profiles/`, and new uploads saved as `frontend/shared/assets/*/upload-*`.
- To clean up after local testing, stop the server and delete `data/*.sqlite*`; the next start recreates them. `git restore data/` no longer applies to the databases.
- Add files by name instead of `git add .`.

---

## Development snapshots

The `development-days\` directory contains the project's learning snapshots, from HTML-only through the locally connected application. Each snapshot's README records its intended stage and run instructions; snapshots are educational copies and may not include current demo features. Each Node-backed snapshot creates **its own databases** on first run.

---

## Team

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Rjay29">
        <img src="https://github.com/Rjay29.png" width="100px;" alt=""/>
      </a>
      <br />
      <sub><b>Arazula, Rjay D.</b></sub>
      <br />
      <br />
      <a href="https://github.com/Rjay29">
        <img src="https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white" />
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/LazyAustin525">
        <img src="https://github.com/LazyAustin525.png" width="100px;" alt=""/>
      </a>
      <br />
      <sub><b>Apolinar, Jev Austin A.</b></sub>
      <br />
      <br />
      <a href="https://github.com/LazyAustin525">
        <img src="https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white" />
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/Nicojin">
        <img src="https://github.com/Nicojin.png" width="100px;" alt=""/>
      </a>
      <br />
      <sub><b>Fernandez, John Rommel P.</b></sub>
      <br />
      <br />
      <a href="https://github.com/Nicojin">
        <img src="https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white" />
      </a>
    </td>
  </tr>
</table>

---

## 📝 Notes

> AniMo is a learning project built to demonstrate a connected full-stack web app (authentication, databases, and an admin dashboard) with no npm dependencies. The only outside services are the public OpenStreetMap map services and, optionally, the Google Gemini API.
