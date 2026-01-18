# Property Rental Platform

A modern property rental platform similar to Airbnb/Booking.com, built with React, TypeScript, and Tailwind CSS.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Mock API**: JSON Server

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd property-rental-frontend
```

2. Install dependencies:

```bash
npm install
```

## Running the Application

You need to run both the JSON Server (mock API) and the Vite dev server.

### Option 1: Run in separate terminals

Terminal 1 - Start the JSON Server (API):

```bash
npm run server
```

Terminal 2 - Start the Vite dev server:

```bash
npm run dev
```

### Option 2: Run concurrently (if you have concurrently installed)

The application will be available at:

- Frontend: http://localhost:5173
- API: http://localhost:3001

## Test User Accounts

| Role           | Email              | Password    |
| -------------- | ------------------ | ----------- |
| Property Owner | owner@test.com     | password123 |
| Property Owner | owner2@test.com    | password123 |
| Customer       | customer@test.com  | password123 |
| Customer       | customer2@test.com | password123 |
| Admin          | admin@test.com     | password123 |

## Features

### Property Owner

- Register as property owner
- Add new property listings (pending approval)
- Edit property details
- Manage property availability (block/unblock dates)
- View and manage booking requests
- Accept/reject booking requests

### Customer

- Register as customer
- Browse available properties
- Filter properties by location, dates, price, capacity, type, and amenities
- View property details
- Make booking requests
- View booking history
- Cancel bookings

### Admin

- View platform dashboard with statistics
- Approve/reject property listings
- Deactivate/activate approved properties
- View and manage all users
- View user activity (property count, booking count)
- View popular properties
- View booking trends

## Project Structure

```
src/
  components/       # Reusable UI components
  layouts/          # Layout components (MainLayout, AuthLayout)
  pages/            # Page components
    auth/           # Login, Register pages
    admin/          # Admin dashboard, properties, users, bookings
    customer/       # Property detail, My bookings
    owner/          # Owner dashboard, properties, bookings
  services/         # API service modules
  stores/           # Zustand state stores
  types/            # TypeScript type definitions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run server` - Start JSON Server (mock API)

## API Endpoints

The JSON Server provides the following endpoints:

- `GET/POST /users` - User management
- `GET/POST/PATCH/DELETE /properties` - Property management
- `GET/POST/PATCH /bookings` - Booking management

## Environment

The API base URL is configured to `http://localhost:3001` in `src/services/api.ts`.
