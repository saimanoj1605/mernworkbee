# WorkBee

WorkBee is a simple hyperlocal gig marketplace that connects **students** with **local businesses**.

Students browse and apply to nearby gigs. Businesses post opportunities, review candidates, accept or reject applications, and mark work complete. Student earnings are calculated from completed gigs (no payment gateway).

This is a college minor project built as a complete, working **MERN** application.

## Features

- Student & business registration / login (JWT + bcrypt)
- Role-based access and ownership checks
- Student & business onboarding + profiles
- Gig CRUD for businesses
- Student gig browse, details, and applications
- Accept / reject candidates
- Complete assigned gigs
- Student earnings from completed work
- Dashboards with live MongoDB statistics
- Loading, empty, and error states
- Responsive UI

## Technology stack

| Layer | Tech |
|-------|------|
| Database | MongoDB Atlas + Mongoose |
| Backend | Node.js + Express.js |
| Frontend | React + Vite + React Router |
| Auth | JWT + bcryptjs |
| API | REST |

## Architecture

```
React (client)
   ↓ REST API
Express (server)
   ↓ JWT middleware / controllers
Mongoose models
   ↓
MongoDB Atlas
```

## Folder structure

```
mernworkbee/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
└── server/                 # Express API
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── scripts/seed.js
    └── server.js
```

## MongoDB Atlas setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access.
3. **Important:** In Atlas → **Network Access**, add your current IP (or `0.0.0.0/0` for development only). Without this, the server cannot connect.
4. Copy the connection string and set it as `MONGO_URI` in `server/.env`.

Example:

```
mongodb+srv://USER:PASSWORD@cluster.mongodb.net/workbee?retryWrites=true&w=majority
```

If you see `querySrv ECONNREFUSED` on Windows, WorkBee already prefers public DNS resolvers for SRV lookups. If the error mentions IP whitelist, fix Network Access in Atlas.
## Environment variables

### Backend — `server/.env`

```
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Copy from `server/.env.example`. Never commit real credentials.

### Frontend — `client/.env`

```
VITE_API_URL=http://localhost:5000/api
```

Do **not** put `MONGO_URI` or `JWT_SECRET` in the React app.

## Backend setup

```bash
cd server
npm install
npm run dev
```

Server starts only after a successful MongoDB connection.

Optional demo seed (development only):

```bash
cd server
node scripts/seed.js
```

Demo accounts after seeding:

- Student: `student@workbee.dev` / `password123`
- Business: `business@workbee.dev` / `password123`

## Frontend setup

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Database collections

1. `users`
2. `studentprofiles`
3. `businessprofiles`
4. `gigs`
5. `applications`

## Authentication

1. Register → password hashed with bcrypt → user saved
2. Login → password compared → JWT issued (`{ id, role }`)
3. Protected requests send `Authorization: Bearer <token>`
4. Backend verifies JWT, role, and ownership

## Student flow

Register → Login → Student onboarding → Dashboard → Profile → Browse gigs → Gig details → Apply → Track application → Accepted → Gig completed → Earnings

## Business flow

Register → Login → Business onboarding → Dashboard → Profile → Create gig → Manage gigs → Candidates → Accept/Reject → Complete gig

## API endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Profile

- `GET|PUT /api/profile/student`
- `GET|PUT /api/profile/business`

### Gigs

- `GET /api/gigs`
- `GET /api/gigs/my`
- `GET /api/gigs/:id`
- `POST /api/gigs`
- `PUT /api/gigs/:id`
- `DELETE /api/gigs/:id`
- `POST /api/gigs/:id/apply`
- `GET /api/gigs/:id/applications`
- `PATCH /api/gigs/:id/complete`

### Applications

- `GET /api/applications/my`
- `GET /api/applications/candidates`
- `PATCH /api/applications/:id/status`

### Dashboard

- `GET /api/dashboard/student`
- `GET /api/dashboard/business`
- `GET /api/dashboard/student/earnings`

Success responses use `{ success, message, data }`. Errors use `{ success: false, message }`.

## Testing checklist

- Register / login / invalid login / duplicate email
- JWT missing or invalid
- Wrong role blocked
- Profile create & update
- Gig create / edit / delete / complete
- Apply / duplicate apply blocked
- Accept / reject / earnings update
- Dashboard stats reflect MongoDB data

## Common errors

| Issue | Fix |
|-------|-----|
| Server exits on start | Check `MONGO_URI` and Atlas network access |
| CORS errors | Ensure `CLIENT_URL` matches the Vite URL |
| Frontend API failures | Confirm `VITE_API_URL=http://localhost:5000/api` |
| 401 on protected pages | Log in again; token may be missing/expired |

## Future improvements

- Email notifications
- Ratings / reviews
- Admin moderation tools
- Optional payments (out of current scope)

---

**WorkBee** — beautiful by design, smooth by experience, simple by engineering, real by data.
