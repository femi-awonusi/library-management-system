# Library Management System

A full-stack library management application built with **NestJS, React, Prisma ORM, and PostgreSQL**. It enables users to browse books, manage reading lists, submit reviews, request to borrow books, and book library spaces. Librarians have access to administrative tools for managing library operations.

## Live Application

- **Frontend:** https://library-management-client-jet.vercel.app/
- **Backend API:** https://library-management-api-rtcr.onrender.com
- **GitHub Repository:** https://github.com/femi-awonusi/library-management-system

## Application Screenshots

### Homepage

![Library homepage](screenshots/01-homepage.png)

### Book Details and Reviews

![Book details and reviews](screenshots/02-book-details-and-reviews.png)

### Reading List

![Reading list](screenshots/03-reading-list.png)

### Space Booking

![Space booking](screenshots/04-space-booking.png)

### Admin Dashboard

![Admin dashboard](screenshots/05-admin-dashboard.png)

### Admin Bookings

![Admin bookings](screenshots/06-admin-bookings.png)

### Booking Conflict Prevention

![Booking conflict prevention](screenshots/07-booking-conflict.png)

## Features

### Book Catalogue

- Browse books and their associated genres.
- Search and filter books.
- Paginated book listings.
- View individual book details.
- Librarian-only book creation, updating, and deletion.

### Authentication and Authorisation

- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Two user roles: `PATRON` and `LIBRARIAN`.
- Protected routes for authorised operations.

### Reading List

- Add and remove books from a personal reading list.
- Persist reading-list data using browser local storage.

### Book Reviews and Ratings

- Submit ratings and written reviews.
- View reviews associated with individual books.
- Display average ratings and review counts.
- Prevent duplicate reviews from the same user for a book.

### Borrow Tracking

- Submit book borrowing requests.
- Track borrowing request statuses.
- Record book returns.
- Calculate overdue fines using a reusable fine-calculation function.

### Library Space Booking

- View and book available library spaces.
- Submit booking requests with start and end times.
- Prevent overlapping bookings for the same space.
- Track booking statuses.

### Admin Dashboard

- View and manage borrowing requests.
- Update borrowing request statuses.
- View space bookings.
- Restrict administrative access to librarians.

## Technologies

| Area            | Technologies                |
| --------------- | --------------------------- |
| Backend         | Node.js, TypeScript, NestJS |
| Frontend        | React, Vite, JavaScript     |
| Database        | PostgreSQL, Neon            |
| ORM             | Prisma ORM                  |
| Authentication  | JWT, Passport               |
| API Validation  | NestJS ValidationPipe, DTOs |
| Testing         | Vitest, Supertest           |
| Deployment      | Render, Vercel              |
| Version Control | Git, GitHub                 |

## Project Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── books/
│   │   ├── bookings/
│   │   ├── borrow-requests/
│   │   ├── genres/
│   │   ├── reviews/
│   │   └── prisma/
│   ├── test/
│   ├── .env.example
│   ├── package.json
│   └── prisma7.config.ts
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── package.json
│   └── vercel.json
├── .gitignore
└── README.md
```

## Database Design

The application uses PostgreSQL with Prisma ORM to manage relational data.

Core database models include:

- **User:** Stores user information and assigned roles.
- **Genre:** Stores book genre categories.
- **Book:** Stores book details and references its genre.
- **Review:** Stores user ratings and reviews for books.
- **BorrowRequest:** Tracks borrowing requests and returns.
- **Space:** Stores library spaces available for booking.
- **Booking:** Stores library space reservations.

The `Role` enum defines:

- `PATRON`
- `LIBRARIAN`

New users default to the `PATRON` role.

Additional enums manage borrowing and booking statuses.

### Database Relationships

The application uses relational database design to maintain data consistency and referential integrity.

For example, the relationship between `Genre` and `Book` is one-to-many: one genre can contain multiple books, while each book references a genre through a foreign key.

The `Review`, `BorrowRequest`, and `Booking` models also establish relationships with users and their associated resources.

### Why PostgreSQL and Prisma?

PostgreSQL was selected because the application contains structured data with clear relationships and requires reliable relational constraints.

Prisma provides:

- Type-safe database queries.
- Schema-based data modelling.
- Database migration management.
- Convenient relationship queries.
- Generated database client functionality.

## Database Seeding

The seed script is located at:

`api/prisma/seed.ts`

It creates initial sample data, including:

- Four genres: Fantasy, Science Fiction, Mystery, and Non-fiction.
- Twenty books distributed across the four genres.

The seed script uses upsert operations to reduce duplicate records when executed repeatedly.

Run it from the `api` directory:

```powershell
npm run db:seed
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm.
- Git.
- PostgreSQL database or Neon account.

### 1. Clone the repository

```powershell
git clone https://github.com/femi-awonusi/library-management-system.git
cd library-management-system
```

### 2. Set up the backend

```powershell
cd api
npm ci
```

Create a `.env` file in the `api` directory using `.env.example` as a template.

Configure the following environment variables:

```env
DATABASE_URL="your-neon-pooled-connection-string"
DIRECT_URL="your-neon-direct-connection-string"
JWT_SECRET="your-secure-jwt-secret"
```

Do not commit your actual `.env` file or expose database credentials and JWT secrets.

### 3. Generate Prisma Client and apply migrations

From the `api` directory:

```powershell
npx prisma generate
npx prisma migrate deploy
```

### 4. Seed the database

```powershell
npm run db:seed
```

### 5. Start the backend

```powershell
npm run start:dev
```

The API runs locally at:

`http://localhost:3000`

### 6. Set up the frontend

Open another VS Code integrated terminal and navigate to the `client` directory:

```powershell
cd client
npm ci
```

Create a `.env` file in `client`:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```powershell
npm run dev
```

The frontend runs locally at:

`http://localhost:5173`

## API Endpoints

The backend exposes REST API endpoints for authentication, catalogue management, reading lists, reviews, borrowing requests, and library space bookings.

| Method | Endpoint                     | Description                                           |
| ------ | ---------------------------- | ----------------------------------------------------- |
| POST   | `/auth/register`             | Register a new user                                   |
| POST   | `/auth/login`                | Authenticate a user                                   |
| GET    | `/books`                     | Retrieve books with search, filtering, and pagination |
| GET    | `/books/:id`                 | Retrieve an individual book                           |
| POST   | `/books`                     | Create a book (librarian)                             |
| PATCH  | `/books/:id`                 | Update a book (librarian)                             |
| DELETE | `/books/:id`                 | Delete a book (librarian)                             |
| GET    | `/genres`                    | Retrieve all genres                                   |
| GET    | `/genres/:id`                | Retrieve an individual genre                          |
| POST   | `/genres`                    | Create a genre                                        |
| PATCH  | `/genres/:id`                | Update a genre                                        |
| DELETE | `/genres/:id`                | Delete a genre                                        |
| GET    | `/reading-list`              | Retrieve the authenticated user's reading list        |
| POST   | `/reading-list`              | Add a book to the reading list                        |
| DELETE | `/reading-list/:bookId`      | Remove a book from the reading list                   |
| DELETE | `/reading-list`              | Clear the reading list                                |
| POST   | `/reading-list/merge`        | Merge locally stored book IDs into the reading list   |
| GET    | `/books/:bookId/reviews`     | Retrieve reviews for a book                           |
| POST   | `/books/:bookId/reviews`     | Submit a review                                       |
| PATCH  | `/books/:bookId/reviews`     | Update a review                                       |
| DELETE | `/books/:bookId/reviews`     | Delete a review                                       |
| GET    | `/borrow-requests`           | Retrieve the authenticated user's borrowing requests  |
| POST   | `/borrow-requests`           | Submit a borrowing request                            |
| PATCH  | `/borrow-requests/:id`       | Update a borrowing request status (librarian)         |
| GET    | `/bookings`                  | Retrieve the authenticated user's bookings            |
| POST   | `/bookings`                  | Create a library space booking                        |
| GET    | `/admin/borrow-requests`     | View all borrowing requests (librarian)               |
| PATCH  | `/admin/borrow-requests/:id` | Update a borrowing request (librarian)                |
| GET    | `/admin/bookings`            | View all bookings (librarian)                         |

### Authentication

Protected endpoints require a valid JWT access token in the request header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Reading-list, borrowing-request, and booking operations require authentication. Administrative operations and borrowing-request status updates require the `LIBRARIAN` role.

````

## Testing

The backend uses Vitest for unit testing and Supertest for end-to-end HTTP testing.

Run unit tests:

```powershell
npm test
````

Run end-to-end tests:

```powershell
npm run test:e2e
```

Build the backend:

```powershell
npm run build
```

### Verified Test Results

The latest successful test runs reported:

| Test category    | Test files | Tests passed |
| ---------------- | ---------: | -----------: |
| Unit tests       |          9 |           25 |
| End-to-end tests |          1 |            5 |
| **Total**        |     **10** |       **30** |

All 30 tests passed successfully.

The unit tests cover booking validation and conflicts, borrowing rules,
administrative operations, review calculations, and fine calculations.

The end-to-end tests cover API responses, book and genre retrieval,
authentication protection, and booking conflict prevention.

## Deployment

The application is deployed using:

- **Render:** Hosts the NestJS backend API.
- **Vercel:** Hosts the React frontend.
- **Neon:** Provides the hosted PostgreSQL database.

Frontend: https://library-management-client-jet.vercel.app/

Backend: https://library-management-api-rtcr.onrender.com

## Engineering Decisions

### Relational Data Modelling

Relational database modelling was chosen to represent the relationships between users, books, genres, reviews, borrowing requests, and bookings.

### JWT Authentication

JWT authentication provides a stateless mechanism for authenticating users and protecting restricted API routes.

### Role-Based Access Control

The application distinguishes between patrons and librarians. Librarian-only operations are protected through authentication and role guards.

### Booking Conflict Prevention

The booking service checks for existing overlapping bookings before creating a new reservation. This prevents conflicting bookings for the same library space.

### Fine Calculation

Overdue fines are calculated through a separate reusable function. This makes the calculation easier to test and maintain.

## Project Status

The application has been implemented and deployed with its core library management features, administrative functionality, automated backend tests, and production builds.
