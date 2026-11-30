# TekBazaar: The KNUST Student Marketplace

CSM 399 Web Development Capstone, Group 47.

TekBazaar is a web app where KNUST students buy and sell food, clothing, books, printing, and services on campus. It replaces scattered WhatsApp status listings with one place to browse, compare sellers, and arrange safe meetups.

## Features

- Browse and search listings by category, price, and hall or hostel
- Seller dashboard to create, edit, and remove listings
- Cart and simulated Mobile Money checkout
- Safe campus meetup points
- Ratings, reviews, and verified student sellers
- Favourites: save listings and return to them later
- Admin panel to manage listings, complaints, and sellers
- Sign up and login with buyer, seller, and admin roles
- Mobile-first, responsive design

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+), React, React Router |
| Backend | Node.js, Express, REST API |
| Database | SQLite |
| Deployment | Frontend on Vercel or Netlify; backend on Render or Railway |

## Repository Structure

```
tekbazaar/
├── frontend/   React application
├── backend/    Express API and SQLite database
├── .gitignore
└── README.md
```

## Getting Started

Setup instructions for each part are added to `frontend/README.md` and `backend/README.md` as the apps are scaffolded. Both parts use a `.env` file; copy the `.env.example` in each folder and fill in the values. Never commit a `.env` file.

## Git Workflow

- `main` always holds working code. Nobody pushes directly to `main`.
- Each task gets its own branch from `main`, named by type and topic, for example `feature/saved-page` or `fix/cart-total`.
- Open a pull request when the work is ready. One teammate reviews and approves before it is merged.
- Write short commit messages that say what changed.
- Pull the latest `main` into your branch before opening a pull request.

## Team

| Member | Role |
|---|---|
| Gareth Edu Martey | Project Manager |
| Joshua Kojo Ackon | UI/UX Designer |
| Owusu Andrews Amoaye | Frontend |
| Nyamekye Blessing Yaw | Frontend |
| Antwi Caleb Dwamena | Frontend |
| Wisdom Mbir | Backend |
| Owusu Jeffery Beniana | Backend |
| Akosah Caleb Appiah | QA and Engineering |
| Kewa Emmanuel Kwame | Quality Assurance |
