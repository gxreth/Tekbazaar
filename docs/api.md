# TekBazaar API Documentation

**Project:** KNUST Student Marketplace  
**Course:** CSM 399 Web Development Capstone  
**Group:** 47

## Base URL

`/api/v1`

All responses use JSON.

## 1. Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | Get all marketplace categories |

## 2. Halls and Hostels

| Method | Endpoint | Description |
|---|---|---|
| GET | `/halls` | Get all halls and hostels |

## 3. Meetup Points

| Method | Endpoint | Description |
|---|---|---|
| GET | `/meetup-points` | Get active meetup points |

## 4. Favourites

Authentication required.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/favourites` | Get user's favourites |
| POST | `/favourites` | Add a favourite listing |
| DELETE | `/favourites/:listingId` | Remove a favourite listing |

### POST Request

```json
{
  "listing_id": 1
}
```

## 5. Orders

Authentication required.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/orders` | Create an order |
| GET | `/orders` | Get user's orders |
| GET | `/orders/:id` | Get order details |

### POST Request

```json
{
  "items": [
    {
      "listing_id": 1,
      "quantity": 2
    }
  ],
  "payment_method": "simulated_momo"
}
```

Payment processing and full checkout are not yet implemented.

## Authentication

Protected endpoints require:

`Authorization: Bearer <token>`

## General Rules

- Prices use Ghana cedis (GHS).
- Users can only access their own favourites and orders.
- Users cannot order their own listings.
- Orders must validate listing availability and quantity.
- Only active meetup points should be returned.
- The frontend and backend must follow these endpoint contracts.

## Standard Error Response

```json
{
  "success": false,
  "message": "An error occurred."
}
```