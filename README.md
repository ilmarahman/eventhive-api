# EventHive API

A RESTful EventHive API built with Node.js, Express, TypeScript, PostgreSQL, JWT, Zod, and bcrypt.

## Features

- JWT authentication and role-based authorization
- Event creation and management
- Event booking management
- Request validation
- Centralized error handling
- PostgreSQL database integration

## Requirements

- Node.js 18 or newer
- PostgreSQL
- npm

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file based on the following variables:

```env
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/eventhive
JWT_SECRET=replace-with-a-secure-secret
```

3. Start the development server:

```bash
npm run dev
```

## API Modules

- `/auth` - registration and login
- `/events` - event CRUD operations
- `/bookings` - booking CRUD operations

## Scripts

- `npm run dev` - run the development server with file watching
- `npm test` - currently reserved for future test configuration
