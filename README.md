# GridWatch GH – Frontend

**Community Power Outage Log & Backup Planner** — CS3139 Web Technologies, End of Semester Project (Question 1)

Student: Agyen-Frempong Kofi Kodua

## Project Overview

GridWatch GH helps communities across Ghana deal with unplanned power outages ("dumsor"). Users log live power status reports for their neighbourhood, confirm reports from their neighbours to make them more reliable, read an area summary to plan work and study, and learn from a Safety & Energy-Saving Tips library. Admins verify or remove false reports, publish official safety advisories, manage the tips library and view platform metrics.

This repository is the **frontend**, built with plain **HTML, CSS and JavaScript** (no frameworks) and hosted on **GitHub Pages**. It talks to the Node.js + PostgreSQL API in the backend repository. It is responsive and works on phones, tablets and laptops.

### Pages

| Page | What it does |
|------|--------------|
| `index.html` | Home: 24-hour stats, latest reports, official advisories |
| `register.html` / `login.html` | Create account (with area + backup setup) / log in |
| `feed.html` | Outage feed: post reports, search, filter by area/status/recency, sort, confirm, edit/delete own |
| `area.html` | Area summary: current status, last-24h breakdown, planning tip, advisories, recent reports |
| `tips.html` | Safety & Energy-Saving Tips: filter by category, search, bookmark, "My bookmarks" |
| `profile.html` | Edit profile (name, area, backup setup, password), backup advice, my reports |
| `admin.html` | Admin dashboard: metrics, report moderation, advisories, tips management, users |

## Deployment Links

| Part | Link |
|------|------|
| Frontend (GitHub Pages) | https://agyenfrempong.github.io/gridwatch-frontend/ |
| Backend API (Render) | https://gridwatch-backend-jwfq.onrender.com |
| Frontend repository | https://github.com/agyenfrempong/gridwatch-frontend |
| Backend repository | https://github.com/agyenfrempong/gridwatch-backend |


## Login Details

| Role | Username (email) | Password |
|------|------------------|----------|
| Regular user | testuser@example.com | password123 |
| Admin | admin@gridwatch.com | Admin@123 |

## Feature Checklist

### 1. Accounts & Location Profiles
- ✅ User registration and login
- ✅ Set city/suburb/neighbourhood and preferred backup setup (Inverter, Solar, Power Bank, Generator, None)
- ✅ Edit profile details

### 2. Outage & Power Status Feed
- ✅ Post power status reports (area, status, estimated duration, notes, timestamp)
- ✅ Search and filter by area, status and recency; sort by newest or most confirmed
- ✅ Edit / delete own reports

### 3. Community Advisories, Tips & Verification
- ✅ Confirm/upvote recent reports from other users
- ✅ Safety & Energy-Saving Tips with category filter, search and bookmarks
- ✅ Summary of recent reports for the user's chosen area

### 4. Admin Moderation & Insights
- ✅ Admin page and actions restricted to the admin role
- ✅ Verify or remove false/spam reports
- ✅ Publish and edit official safety advisories; manage tips
- ✅ Platform metrics (total reports, active outage areas, registered users, and more)

### Other
- ✅ Responsive design (mobile menu, flexible grids)
- ✅ All user content is escaped before display (protects against XSS)

## Installation (run locally)

1. Start the backend first (see the backend README). It runs on `http://localhost:5000`.
2. Clone and serve this repository:

```bash
git clone https://github.com/agyenfrempong/gridwatch-frontend.git
cd gridwatch-frontend
python3 -m http.server 8080      # or: npx serve .  /  VS Code "Live Server"
```

3. Open http://localhost:8080. On `localhost` the site uses the local API automatically; on GitHub Pages it uses the Render API (set in `js/config.js`).

## Project Structure

```
css/style.css       shared styles
js/config.js        API address (local vs Render)
js/api.js           fetch helper + login storage
js/layout.js        navigation bar, toasts, formatting helpers
js/components.js    report cards, report form, advisory cards
*.html              one file per page
```

## AI Accountability & Attribution Log

**AI tool used:** Claude 

| What AI was used for | What I modified / verified myself |
|---|---|
| Partial code generation for the backend (Express routes, JWT authentication, role-based access, PostgreSQL schema) | Tested every feature on the live site: registering, logging in, editing my profile, posting/editing/deleting reports, confirmations, bookmarks and the area summary |
| Seed data (admin account, test user, safety tips, sample reports) | Checked that normal users are blocked from the admin page, then tested every admin action: verifying and removing reports, publishing and editing advisories, adding tips, viewing users and metrics |

| | Set up the Render web service: build/start commands, Node runtime and environment variables (database URL, my own JWT secret, CORS) |
| | Updated `js/config.js` so the frontend points to my actual Render backend URL |
| | Turned on GitHub Pages to publish the frontend |


**Personal reflection:**
When I deployed the backend, Render gave it the address gridwatch-backend-jwfq.onrender.com instead of the gridwatch-backend.onrender.com I expected, so the frontend on GitHub Pages was still calling the old address and the site could not load any data. I fixed it by updating the LIVE_API link in js/config.js to the new Render URL, and after that the reports, tips and advisories loaded straight away. This showed me that the frontend and backend are separate apps that only connect through the API URL, so that link has to be exactly right after every deployment.
