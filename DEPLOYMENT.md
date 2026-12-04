# Deployment Guide

## Project Overview

The Library Management System is deployed using:

- **Frontend:** React and Vite, hosted on Vercel.
- **Backend:** NestJS, hosted on Render.
- **Database:** PostgreSQL, hosted on Neon.
- **ORM:** Prisma.

## Live Application

- **Frontend:** https://library-management-client-jet.vercel.app/
- **Backend API:** https://library-management-api-rtcr.onrender.com
- **Source Code:** https://github.com/femi-awonusi/library-management-system

## 1. Database Deployment - Neon

1. Create a PostgreSQL project in Neon.
2. Obtain the database connection strings.
3. Configure the backend environment variables:
   - `DATABASE_URL`: pooled PostgreSQL connection string used by the application.
   - `DIRECT_URL`: direct PostgreSQL connection string used by Prisma migrations.
4. Keep both connection strings private.

Prisma reads the database configuration from `api/prisma7.config.ts`.

To apply database migrations from the `api` directory, run:

```bash
npx prisma migrate deploy
```

## 2. Backend Deployment - Render

The NestJS API is hosted on Render.

### Configuration

- **Root directory:** `api`
- **Build command:**

```bash
npm install && npx prisma generate && npm run build
```

- **Start command:**

```bash
npm run start:prod
```

### Environment Variables

Configure the following variables in the Render service settings:

| Variable       | Purpose                                                |
| -------------- | ------------------------------------------------------ |
| `DATABASE_URL` | Pooled Neon PostgreSQL connection                      |
| `DIRECT_URL`   | Direct Neon PostgreSQL connection for Prisma           |
| `JWT_SECRET`   | Secret used to sign and verify authentication tokens   |
| `PORT`         | Port supplied by the hosting platform, when applicable |

Never commit environment files or expose secret values in source control.

### Backend Verification

After deployment, verify that:

- The API service starts successfully.
- Authentication endpoints respond.
- Book and genre endpoints return data.
- Protected endpoints accept valid JWT tokens.
- Database-backed operations work correctly.

## 3. Frontend Deployment - Vercel

The React application is hosted on Vercel.

### Configuration

- **Root directory:** `client`
- **Framework:** Vite
- **Build command:**

```bash
npm run build
```

- **Output directory:** `dist`

### Environment Variable

Configure the following variable in Vercel:

| Variable       | Value                                              |
| -------------- | -------------------------------------------------- |
| `VITE_API_URL` | `https://library-management-api-rtcr.onrender.com` |

The frontend uses this variable to communicate with the deployed backend.

### SPA Routing

The file `client/vercel.json` contains a rewrite rule that directs application routes to `index.html`.

This allows React Router routes, such as `/books/:id`, `/reading-list`, and `/admin`, to work when opened or refreshed directly.

## 4. Deployment Verification

The deployed application was checked for the following functionality:

- User registration and login.
- Book catalogue and genre browsing.
- Book details and reviews.
- Reading list persistence.
- Borrow request functionality.
- Space booking creation.
- Prevention of overlapping bookings.
- Librarian administrative dashboard.
- Reading list navigation and management.

The frontend and backend were tested against the deployed database.

## 5. Deployment and Configuration Considerations

- The frontend and backend are deployed as separate services.
- The frontend must use the public backend URL through `VITE_API_URL`.
- The backend must have valid Neon database connection strings.
- JWT authentication requires a configured `JWT_SECRET`.
- Prisma migrations must be applied to the production database.
- Vercel's SPA rewrite is required for direct navigation to frontend routes.
- Environment variables containing credentials must remain private.

## 6. Maintenance and Future Deployments

For subsequent updates:

1. Test changes locally.
2. Run the relevant backend tests and production build.
3. Commit and push changes to the GitHub `main` branch.
4. Confirm that Render and Vercel deployments complete successfully.
5. Verify important application features on the live site.
