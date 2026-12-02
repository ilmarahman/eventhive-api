# EventHive API

EventHive is a RESTful event management API where users can register, authenticate, create events, book tickets, view bookings, and cancel confirmed bookings. It is built with Node.js, Express, TypeScript, PostgreSQL, JWT, Zod, and bcrypt.

## Live Deployment

**Live API base URL:** https://eventhive-api-rho.vercel.app/

**Interview Video:**

- JWT authentication flow: https://drive.google.com/file/d/1l6qPArPAnf9-_fCgrETs54fwYA5RsKSD/view?usp=sharing
- Database Connection Pooling: https://drive.google.com/file/d/1R6m8wIqFXuVpOWvqPN1BfRpjKtruahlh/view?usp=sharing

**Repository:** https://github.com/ilmarahman/eventhive-api

## Features

- User signup and login
- JWT authentication
- Role-based access control for `attendee` and `organizer` users
- Event creation, retrieval, update, and deletion
- Ticket booking and seat availability management
- User booking history and booking cancellation
- Zod request validation
- Centralized JSON error responses
- PostgreSQL persistence

## Technology Stack

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- JSON Web Tokens (JWT)
- Zod
- bcryptjs

## Project Setup

### Prerequisites

- Node.js 18 or newer
- npm
- PostgreSQL

### Installation

```bash
git clone https://github.com/ilmarahman/eventhive-api.git
cd eventhive-api
npm install
```

### Environment Variables

Copy `.env.example` to `.env`, then update the values:

```bash
cp .env.example .env
```

```env
PORT=3000
DATABASE_URL=postgresql://postgres:password@localhost:5432/eventhive
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
```

| Variable         | Description                                      |
| ---------------- | ------------------------------------------------ |
| `PORT`           | Port used by the HTTP server                     |
| `DATABASE_URL`   | PostgreSQL connection string                     |
| `JWT_SECRET`     | Secret used to sign and verify JWT access tokens |
| `JWT_EXPIRES_IN` | Access token lifetime, such as `7d`              |

### Database

Create a PostgreSQL database and ensure the application account can access it. The API queries the following tables:

- `users`
- `events`
- `bookings`

Create matching tables before starting the API, including foreign keys from `events.organizer_id` to `users.id` and from `bookings.event_id` and `bookings.attendee_id` to their related tables.

### Run the API

```bash
npm run dev
```

The API is available locally at `http://localhost:3000` by default.

## Authentication

Protected endpoints require a bearer token:

```http
Authorization: Bearer <token>
```

The token is returned by the login endpoint:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt-token>",
    "user": {
      "id": 1,
      "name": "Example User",
      "email": "user@example.com",
      "role": "attendee"
    }
  }
}
```

## API Base URL

```text
/api/v1
```

All endpoints below are relative to `/api/v1`.

## API Endpoints

### Root

| Method | Endpoint | Access | Description         |
| ------ | -------- | ------ | ------------------- |
| `GET`  | `/`      | Public | Health/root message |

#### Example Response

```json
{
  "success": true,
  "message": "This is root route",
  "author": "Ilma Rahman"
}
```

### Authentication

#### Register a user

```http
POST /api/v1/auth/signup
Content-Type: application/json
```

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "password123",
  "role": "attendee"
}
```

`role` is optional and accepts `attendee` or `organizer`. The default role is `attendee`.

#### Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Events

#### Create an event

```http
POST /api/v1/events
Authorization: Bearer <organizer-token>
Content-Type: application/json
```

```json
{
  "title": "Tech Conference",
  "description": "A conference for software professionals",
  "category": "Technology",
  "date": "2027-01-20T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 25.5
}
```

Requires the `organizer` role.

#### Get all events

```http
GET /api/v1/events
```

This endpoint is public and returns events ordered by newest first.

#### Get a single event

```http
GET /api/v1/events/:id
```

The `id` must be a positive integer.

#### Update an event

```http
PATCH /api/v1/events/:id
Authorization: Bearer <organizer-token>
Content-Type: application/json
```

At least one valid event field is required. Only the event owner can update it.

```json
{
  "location": "Chattogram",
  "total_seats": 120,
  "price": 30
}
```

#### Delete an event

```http
DELETE /api/v1/events/:id
Authorization: Bearer <organizer-token>
```

Only the event owner can delete the event. An event with confirmed bookings cannot be deleted.

### Bookings

#### Book an event

```http
POST /api/v1/bookings
Authorization: Bearer <attendee-or-organizer-token>
Content-Type: application/json
```

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Organizers cannot book their own events. The event must not have started and enough seats must be available.

#### Get authenticated user's bookings

```http
GET /api/v1/bookings
Authorization: Bearer <token>
```

Returns bookings belonging to the currently authenticated user.

#### Cancel a booking

```http
PATCH /api/v1/bookings/:id/cancel
Authorization: Bearer <token>
```

Only the booking owner can cancel it. Cancelled or past-event bookings cannot be cancelled again.

## Endpoint Summary

| Method   | Endpoint                      | Authentication | Authorization         |
| -------- | ----------------------------- | -------------- | --------------------- |
| `GET`    | `/`                           | No             | Public                |
| `POST`   | `/api/v1/auth/signup`         | No             | Public                |
| `POST`   | `/api/v1/auth/login`          | No             | Public                |
| `POST`   | `/api/v1/events`              | Bearer JWT     | Organizer             |
| `GET`    | `/api/v1/events`              | No             | Public                |
| `GET`    | `/api/v1/events/:id`          | No             | Public                |
| `PATCH`  | `/api/v1/events/:id`          | Bearer JWT     | Organizer and owner   |
| `DELETE` | `/api/v1/events/:id`          | Bearer JWT     | Organizer and owner   |
| `POST`   | `/api/v1/bookings`            | Bearer JWT     | Attendee or organizer |
| `GET`    | `/api/v1/bookings`            | Bearer JWT     | Authenticated owner   |
| `PATCH`  | `/api/v1/bookings/:id/cancel` | Bearer JWT     | Booking owner         |

## Standard Error Responses

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP status codes:

| Status | Meaning                                    |
| ------ | ------------------------------------------ |
| `400`  | Invalid request or business rule violation |
| `401`  | Missing or invalid authentication token    |
| `403`  | User lacks permission or ownership         |
| `404`  | Resource not found                         |
| `409`  | Resource conflict                          |
| `500`  | Internal server error                      |

## Scripts

| Command       | Description                                     |
| ------------- | ----------------------------------------------- |
| `npm run dev` | Start the development server with file watching |
| `npm test`    | Reserved for future test configuration          |

## License

This project was created for an academic assignment.
