# UCLAGuessr

UCLAGuessr is a UCLA geography guessing game inspired by GeoGuessr. Players explore a Google Street View panorama around campus, drop a pin on the map to make a guess, and submit their coordinates. The backend calculates the distance and score, and the app displays the results.

## Project Overview

- **Practice and daily challenges:** Play a randomly selected UCLA campus Street View location or compete in the date-specific daily challenge.
- **Game stats and leaderboards:** View round results, personal profile stats, and the daily leaderboard.
- **Guess scoring:** Submit coordinates from the map to get your distance from the target and a calculated score.
- **User accounts:** Sign up, log in, and access protected pages. Passwords are hashed with `bcrypt`, and sessions are stored in the database using HTTP-only cookies.
- **Player search:** Search for usernames on the server and filter the daily leaderboard.
- **Score tracking and sharing:** Track personal-best and daily scores, rank daily players by points and completion time, and copy daily results to share.

## Tech Stack

- **Frontend:** React 19, React Router 7, Vite 8, Tailwind CSS 4, and `@vis.gl/react-google-maps`
- **Backend:** Node.js with Express 5 (CommonJS)
- **Database:** Supabase (PostgreSQL) via `@supabase/supabase-js`
- **Authentication:** Custom username/password auth with `bcrypt` and database-backed session cookies (not Supabase Auth)
- **Testing:** Node's built-in `node:test` runner for backend unit tests and Playwright for browser end-to-end tests

## Architecture (if in GitHub, view in light mode for better viewing experience)

### Diagram 1: Component Diagram

![Component diagram](./diagrams/uml-component-diagram.svg)
High-level component architeture showing how the React Client communicates with the Express Server and Google 
Maps JS API, while the backend handles data with Supabase and metadata validation with the Google Street View API.

### Diagram 2: Sequence Diagram

![Sequence diagram](./diagrams/uml-sequence-diagram-submitting-guess.svg)
Sequence flow for submitting and scoring a guess. Interaction across the Player, React Client, Express Server, and Supabase.

## Prerequisites

- **Git**
- **Node.js and npm:** Node `22.13` or newer is recommended to satisfy the locked Vite (`^20.19.0 || >=22.12.0`) and ESLint (`^20.19.0 || ^22.13.0 || >=24`) version ranges.
- **Supabase project:** Set up with the tables listed in [Database Setup](#database-setup).
- **Google Maps API key:** Enabled for both the **Maps JavaScript API** and the **Street View Metadata API**.
- **Chromium:** Installed via Playwright for running end-to-end tests.

## Environment Variables

Create two `.env` files locally (do not commit either file to Git).

### 1. Root `.env` (Backend)

Create `.env` in the repository root:

```dotenv
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SECRET_KEY=your-supabase-secret-key
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
PORT=3001
NODE_ENV=development
```

### 2. `client/.env` (Frontend)

Create `client/.env`:

```dotenv
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

## Local Installation & Setup

Clone the repo and install dependencies for the root, server, and client packages:

```sh
git clone https://github.com/ady00/cs35l-project.git
cd cs35l-project
npm ci
npm ci --prefix server
npm ci --prefix client
```

### Database Setup

Because this repo does not include SQL migration or seed scripts, create the following tables and foreign-key relationships in your Supabase project before running the app:

- **`users`**: `id`, `username`, `password_hash`
- **`sessions`**: `token`, `user_id`, `expires_at` — link `user_id` to `users.id` so Supabase can join `users(id, username)`, and set a default expiration timestamp for new rows.
- **`locations`**: `id`, `pano_id`, `lat`, `lng`
- **`games`**: `id`, `user_id`, `location_id`, `play_date`, `status`, `started_at`, `guessed_at`, `guess_lat`, `guess_lng`, `distance_km`, `score`, `time_ms` — link `user_id` and `location_id` to `users` and `locations`, and configure default values for fields omitted on game creation (such as `status` and `started_at`).

Signing up through the app populates `users` and `sessions`, and starting/finishing rounds populates `locations` and `games`.

## Running the App Locally

Open two terminals in the repository root to run the backend and frontend side by side.

**1. Start the backend:**

```sh
npm run dev --prefix server
```

The Express server runs at `http://localhost:3001`.

**2. Start the frontend:**

```sh
npm run dev --prefix client
```

Vite serves the app at `http://localhost:5173`. Open that URL in your browser to play. In development, Vite proxies `/api` requests to `http://localhost:3001`, and the game view also makes direct requests to `http://localhost:3001`.

**Optional production build:**

```sh
npm run build --prefix client
```

Once built, Express serves the static files from `client/dist`.

## Running Tests

### Server Unit Tests

```sh
npm --prefix server test
```

### End-to-End Browser Tests

Install Chromium for Playwright once:

```sh
npx playwright install chromium
```

Run the test suite:

```sh
npm run test:e2e
```

Playwright automatically starts the Vite dev server on `http://localhost:5173` and runs the tests in `e2e/`. Backend API routes are mocked during E2E tests so you do not need Express or Supabase running, though you still need a valid `VITE_GOOGLE_MAPS_API_KEY` in `client/.env` and internet access to load Google Maps.
