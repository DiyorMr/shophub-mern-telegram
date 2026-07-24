# ShopHub — MERN E-commerce Platform + Telegram Bot

## 1. Project Description

ShopHub is a full-stack e-commerce management platform combining a React web app, an Express/MongoDB REST API, and a Telegram bot (Telegraf.js) that share the same database. Store owners can manage products, categories, orders, and users from either the web dashboard or Telegram, while customers can browse products and check their account both through the website and directly inside Telegram.

## 2. Technologies

**Frontend:** React 18, Vite, Tailwind CSS, React Router, Zustand, Axios, `React.lazy` + `Suspense`
**Backend:** Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs, Helmet, express-rate-limit, Telegraf.js
**Deployment target:** Netlify (frontend), Render/Railway (backend), MongoDB Atlas (database)

## 3. Features

- JWT authentication (register/login) with bcrypt password hashing
- Role-based authorization (`user` / `admin`) enforced on both REST API and Telegram bot
- Full CRUD for Products and Categories, with pagination and search
- Order model + endpoints (create order, list own/all orders, update status — admin)
- **Shopping cart & checkout**: add-to-cart from the Products page, an in-memory cart drawer with quantity controls, and a checkout flow that creates a real order via the API
- **My Orders / All Orders page**: customers track their own order history and status; admins see every order and can update its status inline
- Admin web dashboard: statistics, user management (block/unblock), product management
- Telegram bot: public commands (`/start`, `/help`, `/info`, `/products`) and admin commands (`/admin`, `/stats`, `/users`, `/broadcast`, `/newproduct`) with reply + inline keyboards, a broadcast confirmation wizard, and a guided step-by-step **product creation wizard**
- Automatic Telegram notifications to admins on new user registration and new orders
- Multi-admin support (via `role: admin` in the database **or** `ADMIN_TELEGRAM_IDS` env var)
- Dark mode with persisted preference
- Lazy-loaded routes with `Suspense` fallback
- Consistent `{ success, message, data }` / `{ success, message }` API response format across the whole API
- Centralized error handling, request logging, Helmet, and rate limiting

## 4. Project Structure

```text
project/
├── backend/
│   ├── config/db.js
│   ├── models/            # User, Category, Product, Order
│   ├── controllers/       # auth, category, product, order, user
│   ├── routes/
│   ├── middleware/         # authMiddleware, adminMiddleware, loggerMiddleware, errorMiddleware, notFoundMiddleware
│   ├── bot/
│   │   ├── bot.js          # wires all commands/actions/scenes together
│   │   ├── commands/       # start, help, info, products, admin, stats, users
│   │   ├── handlers/       # adminGuard.js
│   │   ├── keyboards/      # reply + inline keyboards
│   │   └── scenes/         # broadcastScene.js (Telegraf Wizard)
│   ├── services/           # telegramService.js, broadcastService.js
│   ├── utils/generateToken.js
│   └── server.js
│
├── frontend/
│   └── src/
│       ├── components/     # Navbar, Modal, Pagination, route guards, TelegramBotLink, ...
│       ├── pages/           # Home, Login, Register, Dashboard, Products, Profile, admin/*
│       ├── layouts/MainLayout.jsx
│       ├── services/        # api.js + per-resource service modules
│       └── store/            # authStore, themeStore, toastStore (Zustand)
│
├── .gitignore
└── README.md
```

## 5. Local Installation

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values (see below)
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

Frontend: http://localhost:5173 · Backend: http://localhost:5000

## 6. Environment Variables

**backend/.env**

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
TELEGRAM_BOT_USERNAME=your_bot_username

WEBHOOK_URL=
WEBHOOK_SECRET=

ADMIN_TELEGRAM_IDS=123456789,987654321
```

- `MONGO_URI`: create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and copy the connection string.
- `JWT_SECRET`: generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `TELEGRAM_BOT_TOKEN`: message [@BotFather](https://t.me/BotFather) on Telegram, run `/newbot`, and copy the token it gives you.
- `TELEGRAM_BOT_USERNAME`: the `@username` BotFather assigns your bot (without the `@`).
- `ADMIN_TELEGRAM_IDS`: comma-separated Telegram numeric IDs that should always have admin bot access, regardless of their database role. Get your own ID by messaging [@userinfobot](https://t.me/userinfobot).
- `WEBHOOK_URL` / `WEBHOOK_SECRET`: only needed in production (see §11).
- CORS: `CLIENT_URL` accepts a comma-separated list, e.g. `http://localhost:5173,https://your-app.netlify.app`, so you can allow both local dev and your deployed frontend at once.

**frontend/.env**

```env
VITE_API_URL=http://localhost:5000/api
VITE_TELEGRAM_BOT_USERNAME=your_bot_username
```

## 7. API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register (sends Telegram notification to admins) |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |

### Categories / Products
Both follow the same shape:
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products` `/api/categories` | No | List, paginated (`?page&limit`), products also support `?search=` and `?category=` |
| GET | `/api/products/:id` `/api/categories/:id` | No | Get one |
| POST | `/api/products` `/api/categories` | Yes | Create |
| PUT | `/api/products/:id` `/api/categories/:id` | Yes | Update |
| DELETE | `/api/products/:id` `/api/categories/:id` | Yes | Delete |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/orders` | Yes | Own orders (admins see all), paginated |
| GET | `/api/orders/:id` | Yes | Get one (owner or admin) |
| POST | `/api/orders` | Yes | Create — `{ items: [{ productId, quantity }] }`, notifies admins |
| PUT | `/api/orders/:id` | Admin | Update status |
| DELETE | `/api/orders/:id` | Admin | Delete |

### Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| PUT | `/api/users/profile` | Yes | Update own name |
| PUT | `/api/users/password` | Yes | Change own password |
| GET | `/api/users` | Admin | List all users, paginated |
| GET | `/api/users/:id` | Admin | Get one user |
| PUT | `/api/users/:id/status` | Admin | Block/unblock a user |

### Telegram
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/telegram/webhook` | Telegram sends updates here in production (see §11) |

All list endpoints return:
```json
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 10, "total": 100, "totalPages": 10 } }
```

## 8. Authentication

JWT is issued on register/login and stored in `localStorage` on the frontend. Axios attaches it as `Authorization: Bearer <token>` on every request. On app load, `authStore.restoreSession()` calls `GET /api/auth/me` to revalidate the token (catches expired tokens or blocked accounts) rather than trusting `localStorage` blindly. A `401` anywhere clears the session and redirects to `/login`.

## 9. Telegram Bot Commands (User)

| Command | Description |
|---|---|
| `/start` | Registers/links the Telegram account, shows the main menu |
| `/help` | Lists available commands |
| `/info` | Shows the user's Telegram + linked web account info |
| `/products` (or `/items`) | Browse products via inline keyboard, tap to view details |

Reply keyboard shortcuts (`📦 Products`, `👤 Profile`, `❓ Help`) mirror the commands above.

## 10. Admin Commands

| Command | Description |
|---|---|
| `/admin` | Opens the admin inline-keyboard panel (Statistics / Users / Products / Add Product / Broadcast / Settings) |
| `/stats` | Total & today's users, Telegram users, products, orders |
| `/users` | Paginated user list with role/status |
| `/newproduct` | Guided step-by-step wizard: name → description → price → stock → category (inline picker) → confirm → saved to the database |
| `/broadcast` | Starts a wizard: send message → preview & confirm → sent to every linked Telegram user, with a small delay between sends to respect Telegram's rate limits |

Admin access is granted if the Telegram user's linked database account has `role: "admin"`, **or** if their Telegram ID is listed in `ADMIN_TELEGRAM_IDS` — so you can bootstrap your first admin without touching the database.

## 11. Webhook Configuration

- **Development:** the bot uses long polling automatically — no public URL needed, just set `TELEGRAM_BOT_TOKEN` and run `npm run dev`.
- **Production:** set `NODE_ENV=production` and `WEBHOOK_URL=https://your-backend-domain.com`. On startup the server calls `setWebhook` pointing Telegram at `https://your-backend-domain.com/api/telegram/webhook`, secured with `WEBHOOK_SECRET`. The webhook route is mounted in `server.js` via `bot.webhookCallback(...)`.
- If the bot token is invalid or Telegram is unreachable, the error is logged and **the web API keeps running** — a Telegram outage never takes down the store.

## 12. Deployment Instructions

**Frontend (Netlify):**
1. Push the `frontend/` folder to GitHub.
2. In Netlify: "Add new site" → "Import from Git" → select the repo, set base directory to `frontend`, build command `npm run build`, publish directory `dist`.
3. Add environment variables `VITE_API_URL` (your deployed backend URL + `/api`) and `VITE_TELEGRAM_BOT_USERNAME` in Netlify's site settings.

**Backend (Render or Railway):**
1. Push the `backend/` folder to GitHub.
2. Create a new Web Service, set root directory to `backend`, build command `npm install`, start command `npm start`.
3. Add all variables from `.env.example` in the platform's environment settings, with `NODE_ENV=production`, `CLIENT_URL` set to your Netlify URL, and `WEBHOOK_URL` set to the Render/Railway-provided public URL.

**Database:** create a free MongoDB Atlas cluster, whitelist `0.0.0.0/0` (or your platform's egress IPs) under Network Access, and use its connection string as `MONGO_URI`.

## 13. Live URLs

Not deployed in this environment — I don't have Netlify/Render/MongoDB Atlas/Telegram accounts or credentials to provision here. The steps above are everything needed to deploy it yourself; once live, list your URLs here:

- Frontend: _add your Netlify URL_
- Backend: _add your Render/Railway URL_
- Telegram bot: _add your @bot_username_
