# QuickBite

QuickBite is a full-stack food ordering application built for a Front End Development Frameworks (FEDF) academic project. It uses React and Vite in the browser, an Express/Node.js REST API, and MySQL 8 for persistent accounts, menu items, and orders.

## Features

- Browse an API-backed menu with category filters, search, vegetarian labels, and INR prices.
- Register and sign in with bcrypt password hashing and JWT authentication.
- Add dishes to a cart, change quantities, and remove items.
- Submit an authenticated delivery order. The server reads current menu prices and saves the order and item snapshots together in a MySQL transaction.
- Review order history, delivery details, and current status.
- Use a role-protected admin dashboard for order statistics, order details/status updates, and menu item create/edit/remove actions.
- Responsive layouts for desktop, tablet, and mobile.

The cart is intentionally kept in the current browser session; users, foods, orders, and order items are stored in MySQL. A JWT is kept in browser local storage so a user stays signed in after refresh; it is not being used as a substitute for database persistence.

## Technology stack

- **Frontend:** React 18, Vite, JavaScript, React Router DOM, Axios, Lucide icons, CSS
- **Backend:** Node.js, Express, mysql2, dotenv, bcryptjs, jsonwebtoken, cors, helmet
- **Database:** MySQL Server 8.0

## Folder structure

```text
QuickBite/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/       # Place local images here if you add them
│       ├── components/   # Shared navigation, cards, and route protection
│       ├── context/      # Signed-in user and in-memory cart state
│       ├── pages/        # Home, menu, auth, cart, checkout, orders, admin
│       ├── services/     # Shared Axios API client
│       └── styles/       # Shared and page-specific CSS
│   └── README.md         # Frontend setup and integration notes
├── backend/
│   ├── config/           # MySQL connection pool
│   ├── controllers/      # Request validation and database operations
│   ├── middleware/       # JWT/admin checks and centralized errors
│   ├── routes/           # REST endpoint definitions
│   └── utils/            # Secure administrator setup script
├── database/
│   ├── schema.sql        # MySQL 8 database and table definitions
│   └── seed.sql          # Sample menu items
└── README.md
```

## Prerequisites

Install:

1. Node.js (current LTS; npm is included).
2. MySQL Server 8.0 and a local MySQL client such as MySQL Workbench or `mysql`.

The backend needs a MySQL account that can create/use the `quickbite` database for the schema step and read/write its tables afterward. No root password is needed by the application; create/use a separate local application account if possible.

## 1. Create the database

From the project root, run the schema and sample data scripts using your local MySQL client. In a Windows **Command Prompt** (`cmd.exe`) window:

```bat
mysql -u YOUR_MYSQL_USER -p < database\schema.sql
mysql -u YOUR_MYSQL_USER -p quickbite < database\seed.sql
```

`-p` asks MySQL to prompt in the terminal. Do not put a database password in these commands or in this README. Alternatively, open and execute `database/schema.sql` and then `database/seed.sql` in MySQL Workbench.

The schema creates `quickbite`, `users`, `food_items`, `orders`, and `order_items`. The seed script adds 64 sample Indian menu dishes; it does not create an administrator or a demo password.

## 2. Configure backend environment

In PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env` locally and enter your MySQL host, port, username, and password. Also replace `JWT_SECRET` with a private random value at least 32 characters long. `CLIENT_ORIGIN` should match the frontend URL (default `http://localhost:5173`). The real `.env` file is ignored by Git. For MySQL 8's default password plugin, the backend permits RSA key retrieval only when `DB_HOST` is a loopback address (`localhost`, `127.0.0.1`, or `::1`); use verified TLS or a pinned server key for a remote database.

Example format (these are not real credentials):

```dotenv
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=quickbite_app
DB_PASSWORD=your_local_database_password
DB_NAME=quickbite
JWT_SECRET=use_a_private_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
ADMIN_NAME=QuickBite Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=use_a_private_password_at_least_12_characters
```

To create or update an administrator using the values in your local `.env`, run:

```powershell
cd backend
npm install
npm run create-admin
```

Use the configured `ADMIN_EMAIL` and `ADMIN_PASSWORD` to sign in. The script hashes the password with bcrypt and stores only the hash. Do not commit or share the local `.env`.

## 3. Install and start the backend

From the `backend` folder:

```powershell
npm install
npm run dev
```

The API listens at `http://localhost:5000`. Check `http://localhost:5000/api/health`; a healthy response includes `"database":"connected"`. If MySQL is not configured or available, the backend reports an error instead of returning fake data.

## 4. Install and start the frontend

Open a second terminal at the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The frontend API base URL defaults to `http://localhost:5000/api`. To change it, copy `frontend/.env.example` to `frontend/.env.local`, set `VITE_API_URL` to your backend API base URL, then restart Vite.

## API overview

All responses are JSON. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a customer account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/auth/me` | Signed-in user | Get the current account |
| GET | `/api/foods` | Public | List available menu items; supports `category` and `search` query parameters |
| GET | `/api/foods/:id` | Public | Get one menu item |
| POST | `/api/foods` | Admin | Add a menu item |
| PUT | `/api/foods/:id` | Admin | Edit a menu item |
| DELETE | `/api/foods/:id` | Admin | Hide a menu item (soft delete to keep order history intact) |
| POST | `/api/orders` | Signed-in user | Place an order (server-calculated prices, transaction) |
| GET | `/api/orders/my-orders` | Signed-in user | List the signed-in customer’s orders |
| GET | `/api/orders/:id` | Owner or admin | View order and item details |
| GET | `/api/orders` | Admin | List all customer orders |
| PATCH | `/api/orders/:id/status` | Admin | Set Pending, Confirmed, Preparing, Out for Delivery, Delivered, or Cancelled |
| GET | `/api/orders/admin/stats` | Admin | Read dashboard totals |
| GET | `/api/health` | Public | Check API and database connection |

## How to verify React, Node.js, and MySQL together

1. Start MySQL and apply both SQL scripts.
2. Configure `backend/.env`, run the backend, and check `/api/health` for a connected database.
3. Start the frontend and open the menu. The food cards should come from rows in MySQL.
4. Register a customer, add a menu item to the cart, and complete checkout. Check `/api/orders/my-orders` or the `orders` and `order_items` tables to verify persisted records.
5. Create an admin with `npm run create-admin`, sign in with that account, and use `/admin` to inspect/update orders and manage food.

## Checks

From the `frontend` folder, run `npm run build` to compile the production frontend. Backend JavaScript files can be checked with `node --check <file>`. A real end-to-end database connection can only be verified after MySQL is running and local `backend/.env` values are configured.
