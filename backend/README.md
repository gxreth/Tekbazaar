# TekBazaar Backend

Node.js and Express REST API with a SQLite database.

## Responsibilities

- User accounts and roles (buyer, seller, admin)
- Listings, categories, halls, and meetup points
- Cart and simulated Mobile Money checkout
- Ratings and reviews
- Favourites (saved listings)
- Admin endpoints for listings, complaints, and seller suspension

## Environment

Copy `.env.example` to `.env` and fill in the values. The `.env` file is ignored by Git.

Set `JWT_SECRET` to any long random text, or signup and login will fail.

## Setup

```
npm install
npm run dev
```

The database file and tables are created on first start. The app does not change tables that already exist, so after pulling a change to `config/schema.js`, stop the server, delete the `tekbazaar.db*` files in `data/`, and start again.

Create an admin account with `node scripts/createAdmin.js "Name" email password`.

## Structure

- `server.js` starts the server
- `app.js` sets up middleware and registers routes; tests can import it without starting the server
- `routes/` has one file per feature
- `middleware/` has login checks and error handling
- `config/` has the database connection and schema

Errors are always returned as `{ "error": "message" }`.

## Status

Working: health check, signup and login, reviews, complaints, admin.
Not built yet: listings, favourites, cart, checkout, orders, photo upload.

Owners: Wisdom Mbir and Owusu Jeffery Beniana.
