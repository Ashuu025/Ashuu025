# Sawari Connect

**Find Nearby Drivers Instantly** - A local transport contact platform.

## Overview

Sawari Connect helps passengers find nearby route drivers and contact them directly. No booking system, no payment - just simple connection.

## Tech Stack

- **Frontend:** React, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Auth:** JWT + OTP (passengers), JWT + Password (drivers)

## Features

- Search drivers by route/area/destination
- Driver registration with admin approval
- OTP-based passenger login
- Rating & review system (1-5 stars)
- Driver availability toggle
- Admin dashboard (approve/ban/manage)
- Dark mode toggle
- Mobile-first responsive design
- Privacy-first (passenger numbers never shown)

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend Setup

```bash
cd backend
cp .env.example .env    # Edit with your MongoDB URI
npm install
node seed.js            # Seed sample data
npm start               # Starts on port 5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev             # Starts on port 5173
```

### Demo Accounts (after seeding)

| Role | Phone | Password |
|------|-------|----------|
| Admin | 9999999999 | admin123 |
| Driver | 7006123456 | driver123 |
| Passenger | 9876543210 | (use OTP) |

## API Endpoints

### Auth
- `POST /api/auth/passenger/send-otp`
- `POST /api/auth/passenger/verify-otp`
- `POST /api/auth/driver/register`
- `POST /api/auth/driver/login`
- `POST /api/auth/admin/login`
- `GET /api/auth/me`

### Drivers
- `GET /api/drivers` - List all approved drivers
- `GET /api/drivers/:id` - Get driver details
- `PUT /api/drivers/profile` - Update profile (auth)
- `PUT /api/drivers/availability` - Toggle status (auth)

### Search
- `GET /api/search?q=area` - Smart search
- `GET /api/search?from=X&to=Y` - Route search
- `GET /api/search/suggestions?q=text` - Autocomplete

### Reviews
- `POST /api/reviews/:driverId` - Add review (passenger auth)
- `GET /api/reviews/:driverId` - Get driver reviews

### Admin
- `GET /api/admin/stats` - Platform statistics
- `GET /api/admin/drivers` - All drivers
- `PUT /api/admin/drivers/:id/approve`
- `PUT /api/admin/drivers/:id/ban`
- `DELETE /api/admin/drivers/:id`

## Project Structure

```
sawari-connect/
├── backend/
│   ├── config/db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Driver.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── drivers.js
│   │   ├── search.js
│   │   ├── reviews.js
│   │   └── admin.js
│   ├── utils/generateOTP.js
│   ├── server.js
│   └── seed.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
└── README.md
```

## License

MIT
