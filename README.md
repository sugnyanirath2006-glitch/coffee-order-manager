# JavaShipped – Coffee Order Manager (MERN)

Minor Project · Web Application Projects with React (CSE 3395)

## Stack
MongoDB (Docker) · Express · React 18 (Vite, React Router) · Node.js

## Prerequisites
Node.js 18+, Docker Desktop

## Run it

### 1. Start MongoDB in Docker and seed `coffeeDB`
```bash
docker compose up -d
docker exec -i coffee-mongo mongosh < mongo/init.js
```
(PowerShell: `Get-Content mongo/init.js | docker exec -i coffee-mongo mongosh`)

### 2. Start the API (port 5000)
```bash
cd server
npm install
npm start
```

### 3. Start the React app (port 5173)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

## Routes (React Router)
| Path | Page |
|------|------|
| `/` | Landing page |
| `/menu` | Drinks menu + Order form (modal) |
| `/status` | Customer Order Status (auto-refresh every 5 s) |
| `/analytics` | Analytics dashboard |
| `/kitchen` | Kitchen / Admin page |

## mongosh CRUD demo (for screenshots in your report)
```bash
docker exec -i coffee-mongo mongosh < mongo/crud-demo.js
```
Or open an interactive shell: `docker exec -it coffee-mongo mongosh` then `use coffeeDB`.

## REST API
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/drinks` | List drinks |
| POST | `/api/orders` | Place order (checks stock → "Out of stock", else saves as Received and reduces stock) |
| GET | `/api/orders[?mobile=]` | All orders (Kitchen) / a customer's orders |
| PATCH | `/api/orders/:orderId/status` | Received → Being Prepared → Delivered |
| DELETE | `/api/orders/:orderId` | Cancel (only while Received); restores stock |
| GET | `/api/analytics` | Total orders, total sales, per-drink orders and % |

## Notes
- Total Amount = Price × Quantity (size does not change price, as per the question).
- To see the "Out of stock" message, set a drink's stock to 0:
  `db.drinks.updateOne({name:"Latte"},{$set:{stock:0}})`
- Status colours: Received = blue, Being Prepared = orange, Delivered = green.
- Orders are looked up by mobile number (remembered after you place an order).

## Auth (kitchen staff)
`POST /api/auth/register`, `POST /api/auth/login` (bcrypt + JWT). Kitchen APIs (`GET /api/orders`, `PATCH /api/orders/:orderId/status`) need `Authorization: Bearer <token>`. React `/kitchen` is a protected route -> redirects to `/login`.

## Local env
- `server/.env` (copy from `.env.example`): `MONGODB_URI`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`
- `client/.env` is optional locally (Vite proxy is used). Add `npm install` in `server` again for the new packages.

## Deployment
1. **Atlas**: M0 cluster -> Database Access user -> Network Access `0.0.0.0/0` -> copy URI and add `/coffeeDB`. Seed: `mongosh "<atlas-uri>" --file mongo/init.js` (inserts 6 drinks with stock).
2. **Render** (Web Service): Root Directory `server`, Build `npm install`, Start `npm start`. Env: `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (Vercel URL, no trailing slash). PORT is set by Render.
3. **Vercel**: Root Directory `client`, Framework Vite, Env `VITE_API_URL=https://<render-app>.onrender.com`. `vercel.json` / `public/_redirects` keep /kitchen etc. working on refresh.
4. Update `FRONTEND_URL` on Render with the final Vercel URL and redeploy.

- GitHub:
- Frontend:
- Backend:
